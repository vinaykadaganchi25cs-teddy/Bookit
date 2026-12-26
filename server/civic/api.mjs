import express from "express";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import { randomBytes, randomInt, createHash } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { initialState, visibleState, mutate } from "./state.mjs";

const nonce = () => randomBytes(32).toString("hex");
const digest = (s) => createHash("sha256").update(s).digest("hex");
const route = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
export async function portal(db, config, send) {
  const app = express();
  const origin = new URL(config.CLIENT_URL).origin;
  const cookie = {
    httpOnly: true,
    secure: origin.startsWith("https:"),
    sameSite: "lax",
    path: "/api",
  };
  const state = db.collection("civic"),
    sessions = db.collection("sessions"),
    codes = db.collection("codes");
  await state.updateOne(
    { _id: "portal" },
    { $setOnInsert: initialState() },
    { upsert: true },
  );
  for (const store of [codes, sessions])
    await store.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  app.disable("x-powered-by");
  app.use(
    "/api",
    cookieParser(),
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (
        req.method !== "GET" &&
        (req.headers.origin !== origin || !req.is("application/json"))
      )
        return res.sendStatus(403);
      next();
    },
    express.json({ limit: "32kb" }),
  );
  const login = async (res, email, role) => {
    if (role === "admin" && email !== config.ADMIN_EMAIL?.toLowerCase())
      return res.status(403).json({ error: "Admin access denied." });
    const user = {
      email,
      role,
      _id: digest(email),
      name: email.split("@")[0],
      phone: "",
    };
    const token = nonce(),
      maxAge = 8 * 3600000;
    await sessions.insertOne({
      _id: digest(token),
      user,
      expires: new Date(Date.now() + maxAge),
    });
    res.cookie("bookit", token, { ...cookie, maxAge });
    return user;
  };
  const limiter = rateLimit({ windowMs: 600000, limit: 15 });
  app.use("/api/auth", limiter);
  app.post(
    "/api/auth/email",
    route(async (req, res) => {
      const data = z
        .object({
          email: z.email().max(254),
          role: z.enum(["admin", "customer"]),
          code: z.string().max(12),
        })
        .safeParse(req.body);
      if (!data.success)
        return res
          .status(400)
          .json({ error: "Enter an email and valid code." });
      const { role, code } = data.data,
        email = data.data.email.toLowerCase();
      if (!code) {
        const value = String(randomInt(100000, 1000000));
        const challenge = nonce();
        await codes.updateOne(
          { _id: email },
          {
            $set: {
              hash: digest(challenge + value),
              expires: new Date(Date.now() + 600000),
            },
          },
          { upsert: true },
        );
        await send(
          email,
          "Book It sign-in",
          "Your one-time code is " + value + ". It expires in ten minutes.",
        );
        res.cookie("challenge", challenge, { ...cookie, maxAge: 600000 });
        return res.json({ sent: true });
      }
      const found = await codes.findOneAndDelete({
        _id: email,
        expires: { $gt: new Date() },
        hash: digest((req.cookies.challenge || "") + code),
      });
      if (!found)
        return res.status(401).json({ error: "Invalid or expired code." });
      const user = await login(res, email, role);
      if (user) res.json({ user });
    }),
  );
  const google = new OAuth2Client(
    config.GOOGLE_CLIENT_ID,
    config.GOOGLE_CLIENT_SECRET,
    origin + "/api/auth/callback",
  );
  app.get("/api/auth/google", (req, res) => {
    if (!config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET)
      return res.redirect("/login?error=google");
    const value = nonce() + (req.query.role === "admin" ? "admin" : "customer");
    res.cookie("oauth", value, { ...cookie, maxAge: 300000 });
    res.redirect(
      google.generateAuthUrl({ scope: ["openid", "email"], state: value }),
    );
  });
  app.get(
    "/api/auth/callback",
    route(async (req, res) => {
      const value = req.cookies.oauth;
      res.clearCookie("oauth", cookie);
      if (
        !value ||
        req.query.state !== value ||
        typeof req.query.code !== "string"
      )
        return res.sendStatus(403);
      const { tokens } = await google.getToken(req.query.code);
      const ticket = await google.verifyIdToken({
        idToken: tokens.id_token,
        audience: config.GOOGLE_CLIENT_ID,
      });
      const profile = ticket.getPayload();
      if (
        !profile.email_verified ||
        (!profile.hd && !profile.email.endsWith("@gmail.com"))
      )
        return res.sendStatus(403);
      if (
        await login(
          res,
          profile.email.toLowerCase(),
          value.endsWith("admin") ? "admin" : "customer",
        )
      )
        res.redirect("/");
    }),
  );
  app.post(
    "/api/logout",
    route(async (req, res) => {
      await sessions.deleteOne({ _id: digest(req.cookies.bookit || "") });
      res.clearCookie("bookit", cookie).json({ ok: true });
    }),
  );
  app.use(
    "/api",
    route(async (req, res, next) => {
      const session = await sessions.findOne({
        _id: digest(req.cookies.bookit || ""),
        expires: { $gt: new Date() },
      });
      if (
        !session ||
        (session.user.role === "admin" &&
          session.user.email !== config.ADMIN_EMAIL?.toLowerCase())
      )
        return res.status(401).json({ error: "Sign in again." });
      req.user = session.user;
      next();
    }),
  );
  app.get(
    "/api/state",
    route(async (req, res) =>
      res.json({
        user: req.user,
        state: visibleState(await state.findOne({ _id: "portal" }), req.user),
      }),
    ),
  );
  app.get(
    "/api/pass/:code",
    route(async (req, res) => {
      if (req.user.role !== "admin") return res.sendStatus(403);
      const record = await state.findOne(
        { _id: "portal" },
        {
          projection: {
            bookings: {
              $elemMatch: { status: "APPROVED", gatePassCode: req.params.code },
            },
          },
        },
      );
      const match = record?.bookings?.[0];
      res
        .status(match ? 200 : 404)
        .json({ valid: Boolean(match), bookingId: match?._id });
    }),
  );
  app.post(
    "/api/action",
    route(async (req, res) => {
      const { action, args } = req.body;
      const result = await mutate(state, req.user, action, args);
      if (!result.ok) return res.status(409).json(result);
      if (
        ["approveBooking", "rejectBooking", "createBooking"].includes(action)
      ) {
        const booking =
          result.booking ||
          result.state.bookings.find((b) => b._id === args[0]);
        if (booking)
          send(
            booking.email,
            "Book It booking update",
            "Booking " + booking._id + " is " + booking.status + ".",
          ).catch(() => console.warn("Notification delivery failed."));
      }
      res.json(result);
    }),
  );
  app.use("/api", (req, res) => res.sendStatus(404));
  app.use((err, req, res, next) => {
    console.error("Portal request failed", err.name);
    res
      .status(err.status || 500)
      .json({ error: "Request failed. Check server configuration." });
  });
  return app;
}

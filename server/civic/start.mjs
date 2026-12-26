import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import path from "node:path";
import { portal } from "./api.mjs";
const env = process.env;
if (!env.CLIENT_URL || !env.DATABASE)
  throw new Error(
    "Set CLIENT_URL and DATABASE before starting the shared portal.",
  );
const db = await mongoose.createConnection(env.DATABASE).asPromise();
const mail = nodemailer.createTransport({
  host: env.SMTP_HOST || "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: { user: env.SENDER_EMAIL, pass: env.SENDER_PASSWORD },
});
const app = await portal(db.db, env, (to, subject, text) =>
  mail.sendMail({ from: env.SENDER_EMAIL, to, subject, text }),
);
const build = path.resolve(import.meta.dirname, "../../client/build");
app.use(express.static(build));
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));
app.listen(Number(env.PORT || 5000), env.BIND_HOST || "127.0.0.1");

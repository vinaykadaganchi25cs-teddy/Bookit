import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { portal } from "../civic/api.mjs";
test("one-time sign-in, concurrent approvals, pass lookup and logout", async (t) => {
  const mongo = await MongoMemoryServer.create({
    binary: { version: "8.0.12" },
  });

  const db = await mongoose.createConnection(mongo.getUri()).asPromise();

  const origin = "http://localhost:3000";
  const inbox = new Map();
  const app = await portal(
    db.db,
    { CLIENT_URL: origin, ADMIN_EMAIL: "admin@example.com" },
    async (to, subject, text) => inbox.set(to, text),
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    await db.close();
    await mongo.stop();
  });
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  async function signIn(email, role) {
    let cookie = "";
    const request = async (path, body) => {
      const r = await fetch(base + path, {
        headers: { cookie, origin, "Content-Type": "application/json" },
        method: body ? "POST" : "GET",
        body: JSON.stringify(body),
      });
      if (r.headers.has("set-cookie"))
        cookie = r.headers.get("set-cookie").split(";")[0];
      return r;
    };
    const login = (code) => request("auth/email", { role, email, code });
    assert.equal((await login("")).status, 200);
    const code = inbox.get(email).match(/\d{6}/)[0];
    assert.equal((await login(code)).status, 200);
    assert.equal((await login(code)).status, 401);
    return request;
  }
  const a = await signIn("one@example.com", "customer"),
    b = await signIn("two@example.com", "customer"),
    admin = await signIn("admin@example.com", "admin");
  const book = async (request) =>
    await (
      await request("action", {
        action: "createBooking",
        args: [
          {
            bookedHallId: "hall-town-hall",
            eventName: "Event",
            eventManager: "Guest",
            organizingClub: "Group",
            eventDateType: "full",
            eventDate: "2030-02-01",
            phoneNumber: "1234567890",
          },
        ],
      })
    ).json();
  const pair = await Promise.all([book(a), book(b)]);
  pair.forEach((r) => assert.ok(r.booking, r.error));
  const approve = (b) =>
    admin("action", { action: "approveBooking", args: [b.booking._id] });
  const results = await Promise.all(pair.map(approve));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const approved = (await results.find((r) => r.ok).json()).booking;
  assert.equal((await admin("pass/" + approved.gatePassCode)).status, 200);
  assert.equal((await a("pass/" + approved.gatePassCode)).status, 403);
  await a("logout", {});
  assert.equal((await a("state")).status, 401);
});

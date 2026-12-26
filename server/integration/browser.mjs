import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { portal } from "../civic/api.mjs";
import { createRequire } from "node:module";
const fromClient = createRequire(
  new URL("../../client/package.json", import.meta.url),
);
const { chromium } = fromClient("@playwright/test");
const { build } = fromClient("vite");
import { once } from "node:events";
import path from "node:path";
import { tmpdir } from "node:os";
import { mkdtemp, rm } from "node:fs/promises";
import assert from "node:assert/strict";
import express from "express";
import { test } from "node:test";

test("shared browser portal submits a hall request and persists on reload", async (t) => {
  const outDir = await mkdtemp(path.join(tmpdir(), "bookit-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  process.env.VITE_SHARED = "true";
  process.chdir(path.resolve(import.meta.dirname, "../../client"));
  await build({ logLevel: "error", build: { outDir } });
  const mongo = await MongoMemoryServer.create({
    binary: { version: "8.0.12" },
  });
  let browser, db, server;
  t.after(async () => {
    await browser?.close();
    server?.close();
    await db?.close();
    await mongo.stop();
  });
  db = await mongoose.createConnection(mongo.getUri()).asPromise();
  let code;
  const config = { CLIENT_URL: "http://127.0.0.1:4183" };
  const app = await portal(db.db, config, async (to, subject, text) => {
    if (subject.includes("sign-in")) code = text.match(/\d{6}/)[0];
  });
  app.use(express.static(outDir));
  app.get("*", (req, res) => res.sendFile(path.join(outDir, "index.html")));
  server = app.listen(4183, "127.0.0.1");
  await once(server, "listening");
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || undefined,
  });
  const page = await browser.newPage();
  // Hosted Chromium can render the embedded 3D hall in software.
  page.setDefaultTimeout(45000);
  await page.route("**/*", (r) =>
    r.request().url().startsWith(config.CLIENT_URL) ? r.continue() : r.abort(),
  );
  page.on("pageerror", (err) => console.error(err.message));
  await page.goto(config.CLIENT_URL + "/login");
  await page.fill("#login-email", "guest@example.com");
  await page.getByText("Send email code").click();
  await page
    .getByRole("status")
    .filter({ hasText: "Check your email" })
    .waitFor();
  await page.fill("#login-password", code);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/halls");
  await page.getByText("Bengaluru Halls in Interactive 3D", { exact: true }).waitFor();
  await page.goto(
    config.CLIENT_URL + "/bookingForm/hall-town-hall/Town?date=2030-02-01",
  );
  await page.getByPlaceholder(/Ward 160/).fill("Community meetup");
  await page.getByPlaceholder(/Lake Trust/).fill("Club");
  await page.getByPlaceholder("9845123456").fill("1234567890");
  await page.getByRole("button", { name: /Demo payment/ }).click();
  await page.getByRole("button", { name: /^Pay .*via/ }).click();
  await page.waitForURL("**/bookings");
  await page.reload();
  await page.getByText("Community meetup", { exact: true }).first().waitFor();
  assert.equal(
    await page.evaluate(() => localStorage.getItem("bookit_civic_bookings_v2")),
    null,
  );
});

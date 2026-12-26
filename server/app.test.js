const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
process.env.CLIENT_URL = "http://localhost:3000";
process.env.SECRET_KEY = "test-fixture-only";
const app = require("./app");
const jwt = require("jsonwebtoken");
const User = require("./model/userSchema");
const authenticate = require("./middleware/authenticate");

let server, url;
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  url = "http://127.0.0.1:" + server.address().port + "/halls/1";
});
after(() => server.close());

test("protected hall requests reject missing and malformed credentials", async () => {
  for (const authorization of ["", "Basic value", "Bearer invalid"]) {
    const response = await fetch(url, { headers: { authorization } });
    assert.equal(response.status, 401);
  }
});

test("credentialed CORS allows the configured client without reflecting arbitrary origins", async () => {
  for (const origin of [process.env.CLIENT_URL, "https://other.example"]) {
    const response = await fetch(url, { method: "OPTIONS", headers: { origin } });
    assert.equal(response.headers.get("access-control-allow-origin"), process.env.CLIENT_URL);
  }
});

test("a signed session must still be present on the user", async (t) => {
  const token = jwt.sign({ _id: "demo" }, process.env.SECRET_KEY);
  const lookup = t.mock.method(User, "findOne", async () => ({ _id: "demo" }));
  const req = { headers: { authorization: "Bearer " + token } };
  const res = { sendStatus: (code) => code };
  let calls = 0;
  await authenticate(req, res, () => calls++);
  assert.equal(req.userID, "demo");
  assert.deepEqual(lookup.mock.calls[0].arguments[0], { _id: "demo", "tokens.token": token });
  lookup.mock.mockImplementation(async () => null);
  assert.equal(await authenticate(req, res, () => calls++), 401);
  assert.equal(calls, 1);
});

test("user JSON omits credential fields without changing the document", () => {
  const user = new User({
    name: "Guest", password: "fixture", cpassword: "fixture", adminKey: "fixture",
    tokens: [{ token: "fixture" }], verifyToken: "fixture",
  });
  const response = JSON.parse(JSON.stringify({ user }));
  assert.equal(response.user.name, "Guest");
  for (const field of ["password", "cpassword", "adminKey", "tokens", "verifyToken"]) {
    assert.equal(Object.hasOwn(response.user, field), false);
  }
  assert.equal(user.password, "fixture");
});

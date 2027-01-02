import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { login } from "../controllers/authController.js";
import auth from "../middleware/auth.js";

test("login and authenticated routes agree on session version", async t => {
  process.env.JWT_SECRET = "local-fixture";
  const user = { _id: "test", tokenVersion: 3, isVerified: true, password: await bcrypt.hash("test", 4) };
  t.mock.method(User, "findOne", async () => user);
  t.mock.method(User, "findById", () => ({ select: async () => user }));
  const res = { status(code) { this.code = code; return this; }, json: value => value };
  const { token } = await login({ body: { email: "a@example.org", password: "test" } }, res);
  assert.equal(jwt.verify(token, process.env.JWT_SECRET).tokenVersion, 3);
  for (const req of [
    { get: () => 'Bearer ' + token },
    { get: () => undefined, cookies: { token } },
  ]) {
    await auth(req, res, () => {});
    assert.equal(req.user, user);
  }
  user.tokenVersion++;
  await auth({ get: () => 'Bearer ' + token }, res, () => assert.fail());
  assert.equal(res.code, 401);
});

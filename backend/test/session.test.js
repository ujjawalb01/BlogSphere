import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { register, login, resendOTP } from "../controllers/authController.js";
import auth from "../middleware/auth.js";

test("login and authenticated routes agree on session version", async t => {
  process.env.JWT_SECRET = "local-fixture";
  const user = { _id: "test", tokenVersion: 3, isVerified: false, password: await bcrypt.hash("test", 4) };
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

test("signup creates a password profile and returns a session without email verification", async t => {
  process.env.JWT_SECRET = "local-fixture";
  const body = { name: " Reader ", username: "Reader", email: "Reader@Example.org", password: "testing123" };
  const create = t.mock.method(User, "create", async fields => new User(fields));
  const res = { status(code) { this.code = code; return this; }, json: value => value };
  const result = await register({ body }, res);
  const account = await create.mock.calls[0].result;
  assert.equal(account.isVerified, false);
  assert.equal(account.email, "reader@example.org");
  assert.equal(account.username, "reader");
  assert.equal(await bcrypt.compare(body.password, account.password), true);
  assert.equal(result.user.password, undefined);
  assert.equal(jwt.verify(result.token, process.env.JWT_SECRET).id, String(account._id));
  create.mock.mockImplementation(async () => { throw Object.assign(new Error(), { code: 11000 }); });
  await register({ body }, res);
  assert.equal(res.code, 409);
  await resendOTP({ body: { email: body.email, purpose: "register" } }, res);
  assert.equal(res.code, 400);
});

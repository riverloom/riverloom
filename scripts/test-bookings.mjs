import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import ts from "typescript";
import { createHash } from "node:crypto";

const source = fs.readFileSync("src/app/api/bookings/route.ts", "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const base = { triggerEvent: "BOOKING_CREATED", payload: { uid: "booking_12345678", title: "Discovery call", attendee: { name: "Customer", email: "customer@example.invalid" }, startTime: "2030-01-01T10:00:00Z", endTime: "2030-01-01T10:30:00Z" } };
const fullEnv = { RESEND_API_KEY: "mock-secret-never-returned", CONTACT_FROM_EMAIL: "RiverLoom <noreply@example.invalid>", CONTACT_EMAIL: "inbox@example.invalid" };

async function run({ env = fullEnv, body = base, result = { data: { id: "email-1" } }, throws = false } = {}) {
  const sent = [];
  const exports = {};
  vm.runInNewContext(code, { exports, process: { env }, require: (name) => {
    if (name === "next/server") return { NextResponse: { json: (body, options = {}) => ({ body, status: options.status ?? 200 }) } };
    if (name === "node:crypto") return { createHash: () => ({ update: (value) => ({ digest: () => createHash("sha256").update(value).digest("hex") }) }) };
    if (name === "resend") return { Resend: class { emails = { send: async (...args) => { sent.push(args); if (throws) throw new Error("mock timeout containing secret"); return result; } }; } };
    throw new Error(`Unexpected import ${name}`);
  } });
  const response = await exports.POST({ json: async () => body });
  return { response, sent };
}

const success = await run();
assert.equal(success.response.status, 200);
assert.equal(success.sent[0][0].to[0], "inbox@example.invalid");
assert.equal(success.sent[0][0].from, "RiverLoom <noreply@example.invalid>");
assert.equal(success.sent[0][0].replyTo, "customer@example.invalid");
const key = success.sent[0][1].idempotencyKey;
assert.equal(key, `booking-${createHash("sha256").update(base.payload.uid).digest("hex")}`);
assert.equal((await run({ env: { CONTACT_FROM_EMAIL: fullEnv.CONTACT_FROM_EMAIL, CONTACT_EMAIL: fullEnv.CONTACT_EMAIL } })).response.status, 503);
assert.equal((await run({ env: { RESEND_API_KEY: fullEnv.RESEND_API_KEY, CONTACT_EMAIL: fullEnv.CONTACT_EMAIL } })).response.status, 503);
assert.equal((await run({ env: { RESEND_API_KEY: fullEnv.RESEND_API_KEY, CONTACT_FROM_EMAIL: fullEnv.CONTACT_FROM_EMAIL } })).response.status, 503);
assert.equal((await run({ result: { error: { message: "rejected" } } })).response.status, 502);
assert.equal((await run({ throws: true })).response.status, 502);
for (const body of [null, [], { payload: { title: "missing uid" } }, { ...base, payload: { ...base.payload, attendee: { email: "invalid" } } }, { ...base, payload: { ...base.payload, uid: "bad uid" } }]) {
  const invalid = await run({ body }); assert.equal(invalid.response.status, 400); assert.equal(invalid.sent.length, 0);
}
const retry1 = await run(); const retry2 = await run();
assert.equal(retry1.sent[0][1].idempotencyKey, retry2.sent[0][1].idempotencyKey);
assert.notEqual((await run({ body: { ...base, payload: { ...base.payload, uid: "booking_87654321" } } })).sent[0][1].idempotencyKey, key);
const conflict = await run({ result: { error: { message: "idempotency conflict" } } });
assert.equal(conflict.response.status, 502);
assert.equal(JSON.stringify(conflict.response.body).includes("mock-secret"), false);
assert.equal(JSON.stringify(conflict.response.body).includes("customer@example"), false);
assert.equal((await run({ body: { triggerEvent: "BOOKING_CANCELLED", payload: {} } })).sent.length, 0);
console.log("Booking handler: 14 mocked scenarios passed; no network requests.");

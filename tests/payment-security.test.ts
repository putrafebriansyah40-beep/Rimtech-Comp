import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { config, isSandboxSimulationAllowed } from "../src/lib/config";
import { midtransWebhookSchema } from "../src/lib/validations";
import { verifySignature, parseMidtransTime } from "../src/lib/services/payment";
import { checkRateLimit } from "../src/lib/rate-limit";
import { POST as webhookPost } from "../src/app/api/payment/webhook/route";
import { POST as simulatePost } from "../src/app/api/payment/simulate/route";

test("verifySignature menolak payload cacat dan menerima signature SHA-512 sah", () => {
  const prevKey = config.midtrans.serverKey;
  config.midtrans.serverKey = "SB-Mid-test-server-key";

  try {
    const orderId = "INV-20261130-001";
    const statusCode = "200";
    const grossAmount = "50000.00";
    const validSig = crypto
      .createHash("sha512")
      .update(orderId + statusCode + grossAmount + config.midtrans.serverKey)
      .digest("hex");

    assert.equal(
      verifySignature({
        order_id: orderId,
        status_code: statusCode,
        gross_amount: grossAmount,
        signature_key: validSig,
        transaction_status: "settlement",
      }),
      true,
    );

    assert.equal(
      verifySignature({
        order_id: orderId,
        status_code: statusCode,
        gross_amount: grossAmount,
        signature_key: "deadbeef".repeat(16),
        transaction_status: "settlement",
      }),
      false,
    );

    assert.equal(
      verifySignature({
        order_id: orderId,
        status_code: statusCode,
        gross_amount: grossAmount,
        signature_key: 12345 as unknown as string,
        transaction_status: "settlement",
      }),
      false,
    );
  } finally {
    config.midtrans.serverKey = prevKey;
  }
});

test("webhook endpoint mengembalikan 400 untuk payload cacat dan 403 untuk signature palsu", async () => {
  const prevKey = config.midtrans.serverKey;
  config.midtrans.serverKey = "SB-Mid-test-server-key";

  try {
    const malformedReq = new Request("http://localhost/api/payment/webhook", {
      method: "POST",
      body: JSON.stringify({ order_id: "INV-1", signature_key: 99999 }),
    });
    const badRes = await webhookPost(malformedReq);
    assert.equal(badRes.status, 400);
    assert.equal(midtransWebhookSchema.safeParse({ order_id: "INV-1", signature_key: 99999 }).success, false);

    const forgedReq = new Request("http://localhost/api/payment/webhook", {
      method: "POST",
      body: JSON.stringify({
        order_id: "INV-20261130-001",
        status_code: "200",
        gross_amount: "50000.00",
        signature_key: "fakesig",
        transaction_status: "settlement",
      }),
    });
    const forgedRes = await webhookPost(forgedReq);
    assert.equal(forgedRes.status, 403);
  } finally {
    config.midtrans.serverKey = prevKey;
  }
});

test("simulasi pembayaran terkunci mutlak saat NODE_ENV=production atau MIDTRANS_IS_PRODUCTION=true", async () => {
  const env = process.env as Record<string, string | undefined>;
  const prevNodeEnv = env.NODE_ENV;
  const prevProdFlag = config.midtrans.isProduction;

  try {
    env.NODE_ENV = "production";
    assert.equal(isSandboxSimulationAllowed(), false);

    const req = new Request("http://localhost/api/payment/simulate", {
      method: "POST",
      body: JSON.stringify({ bookingCode: "RMC-20261130-001" }),
    });
    const resProdEnv = await simulatePost(req);
    assert.equal(resProdEnv.status, 403);

    env.NODE_ENV = "test";
    config.midtrans.isProduction = true;
    assert.equal(isSandboxSimulationAllowed(), false);
  } finally {
    env.NODE_ENV = prevNodeEnv;
    config.midtrans.isProduction = prevProdFlag;
  }
});

test("parseMidtransTime dan checkRateLimit bekerja dengan aman", () => {
  const wibDate = parseMidtransTime("2026-11-30 22:30:00");
  assert.ok(wibDate instanceof Date && !Number.isNaN(wibDate.getTime()));
  assert.equal(parseMidtransTime("bukan-tanggal"), undefined);

  const key = `test-status-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 60_000), true);
  assert.equal(checkRateLimit(key, 2, 60_000), true);
  assert.equal(checkRateLimit(key, 2, 60_000), false);
});

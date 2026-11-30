import { NextResponse } from "next/server";
import {
  mapMidtransStatus,
  parseMidtransTime,
  verifySignature,
} from "@/lib/services/payment";
import { BookingError, markPaymentClosed, markPaymentSettled } from "@/lib/services/booking";
import { midtransWebhookSchema } from "@/lib/validations";

/**
 * POST /api/payment/webhook - Notifikasi HTTP(S) dari Midtrans (FR-04)
 * Set URL ini di Dashboard Midtrans: Settings -> Configuration -> Payment Notification URL
 */
export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ message: "invalid payload" }, { status: 400 });
  }

  const parsed = midtransWebhookSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ message: "invalid payload schema" }, { status: 400 });
  }
  const n = parsed.data;

  if (!verifySignature(n)) {
    return NextResponse.json({ message: "invalid signature" }, { status: 403 });
  }

  const status = mapMidtransStatus(n);
  try {
    if (status === "SETTLEMENT") {
      await markPaymentSettled(
        n.order_id,
        parseMidtransTime(n.settlement_time ?? n.transaction_time),
        Number(n.gross_amount),
      );
    } else if (status === "EXPIRED" || status === "FAILED") {
      await markPaymentClosed(n.order_id, status);
    }
  } catch (err) {
    if (err instanceof BookingError) {
      return NextResponse.json({ message: err.message }, { status: 400 });
    }
    console.error("[WEBHOOK] gagal memproses notifikasi", err);
    return NextResponse.json({ message: "error" }, { status: 500 });
  }

  return NextResponse.json({ message: "ok" });
}

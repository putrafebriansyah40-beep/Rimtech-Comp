import { NextResponse } from "next/server";
import { getBookingByCode, markPaymentClosed, markPaymentSettled } from "@/lib/services/booking";
import {
  getMidtransTransactionStatus,
  mapMidtransStatus,
  parseMidtransTime,
} from "@/lib/services/payment";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** GET /api/booking/:code/status - polling status pembayaran di halaman QRIS */
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const ip = getClientIp(req);
  if (!checkRateLimit(`status:${ip}:${code.toUpperCase()}`, 40, 60_000)) {
    return NextResponse.json({ error: "Terlalu sering memeriksa status." }, { status: 429 });
  }

  const booking = await getBookingByCode(code);
  if (!booking) return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });

  const dp = booking.payments.find((p) => p.paymentType === "DP_QRIS");

  // Sinkronkan status langsung ke Midtrans saat masih PENDING (mendukung localhost tanpa webhook publik)
  if (dp && dp.paymentStatus === "PENDING" && dp.gatewayOrderId) {
    const midtransStatus = await getMidtransTransactionStatus(dp.gatewayOrderId);
    if (midtransStatus) {
      const mapped = mapMidtransStatus(midtransStatus);
      if (mapped === "SETTLEMENT") {
        try {
          await markPaymentSettled(
            dp.gatewayOrderId,
            parseMidtransTime(midtransStatus.settlement_time ?? midtransStatus.transaction_time),
            Number(midtransStatus.gross_amount),
          );
          return NextResponse.json({
            bookingCode: booking.bookingCode,
            bookingStatus: "MENUNGGU_KONFIRMASI",
            paymentStatus: "SETTLEMENT",
            expiresAt: dp.expiresAt,
          });
        } catch (err) {
          console.error("[STATUS SYNC] gagal verifikasi settlement:", err);
        }
      } else if (mapped === "EXPIRED" || mapped === "FAILED") {
        await markPaymentClosed(dp.gatewayOrderId, mapped);
        return NextResponse.json({
          bookingCode: booking.bookingCode,
          bookingStatus: "DIBATALKAN",
          paymentStatus: mapped,
          expiresAt: dp.expiresAt,
        });
      }
    }
  }

  return NextResponse.json({
    bookingCode: booking.bookingCode,
    bookingStatus: booking.bookingStatus,
    paymentStatus: dp?.paymentStatus ?? null,
    expiresAt: dp?.expiresAt ?? null,
  });
}

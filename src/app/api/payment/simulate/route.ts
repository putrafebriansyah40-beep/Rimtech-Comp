import { NextResponse } from "next/server";
import { z } from "zod";
import { isSandboxSimulationAllowed } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { markPaymentClosed, markPaymentSettled } from "@/lib/services/booking";

/**
 * POST /api/payment/simulate - HANYA aktif pada mode non-production (dev/sandbox lokal).
 * Mensimulasikan callback "settlement" untuk keperluan pengujian tanpa uang asli.
 */
export async function POST(req: Request) {
  // Blokir mutlak saat NODE_ENV=production maupun MIDTRANS_IS_PRODUCTION=true
  if (!isSandboxSimulationAllowed()) {
    return NextResponse.json({ error: "Mode simulasi dinonaktifkan pada lingkungan produksi" }, { status: 403 });
  }
  const parsed = z.object({ bookingCode: z.string().min(5) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const payment = await prisma.payment.findFirst({
    where: {
      paymentType: "DP_QRIS",
      paymentStatus: "PENDING",
      booking: {
        bookingCode: parsed.data.bookingCode,
        bookingStatus: "MENUNGGU_PEMBAYARAN",
      },
    },
  });
  if (!payment?.gatewayOrderId) {
    return NextResponse.json({ error: "Tagihan tidak ditemukan / sudah diproses" }, { status: 404 });
  }
  if (payment.expiresAt && payment.expiresAt.getTime() < Date.now()) {
    await markPaymentClosed(payment.gatewayOrderId, "EXPIRED");
    return NextResponse.json(
      { error: "Batas waktu pembayaran telah habis dan pesanan dibatalkan." },
      { status: 410 },
    );
  }

  await markPaymentSettled(payment.gatewayOrderId);
  return NextResponse.json({ ok: true });
}

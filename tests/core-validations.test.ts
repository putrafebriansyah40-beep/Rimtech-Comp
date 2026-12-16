import { test } from "node:test";
import assert from "node:assert/strict";
import {
  updateProfileSchema,
  changePasswordSchema,
  unrepairableSchema,
} from "../src/lib/validations";
import { maskName, maskPhone, normalizePhone, classifyBookingPayment, buildTransaksiUrl } from "../src/lib/utils";
import { getWeekStartWIB, getCalendarWeekRangeWIB, parseCustomDateRangeWIB } from "../src/lib/dates";
import { buildFinancialReportPdf } from "../src/lib/pdf-report";

test("updateProfileSchema memvalidasi nama tampilan dan nomor WhatsApp opsional", () => {
  assert.equal(updateProfileSchema.safeParse({ name: "Teknisi Utama", phoneNumber: "" }).success, true);

  const withPhone = updateProfileSchema.safeParse({
    name: "Teknisi RimTech",
    phoneNumber: "0812-3456-7890",
  });
  assert.equal(withPhone.success, true);
  if (withPhone.success) {
    assert.equal(withPhone.data.phoneNumber, "081234567890");
    assert.equal(normalizePhone(withPhone.data.phoneNumber ?? ""), "6281234567890");
  }

  assert.equal(updateProfileSchema.safeParse({ name: "AB", phoneNumber: "" }).success, false);
  assert.equal(
    updateProfileSchema.safeParse({ name: "Teknisi", phoneNumber: "12345" }).success,
    false,
  );
});

test("changePasswordSchema menegakkan panjang minimal, kecocokan konfirmasi, dan password berbeda", () => {
  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: "old-password-123",
      newPassword: "short",
      confirmPassword: "short",
    }).success,
    false,
  );

  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: "old-password-123",
      newPassword: "new-password-456",
      confirmPassword: "mismatch-password",
    }).success,
    false,
  );

  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: "same-password-123",
      newPassword: "same-password-123",
      confirmPassword: "same-password-123",
    }).success,
    false,
  );

  assert.equal(
    changePasswordSchema.safeParse({
      currentPassword: "old-password-123",
      newPassword: "new-password-456",
      confirmPassword: "new-password-456",
    }).success,
    true,
  );
});

test("maskName dan maskPhone menyamarkan PII pelanggan secara konsisten", () => {
  assert.equal(maskName("Febri Pratama"), "F***i P*****a");
  const maskedPhone = maskPhone("6285712345678");
  assert.equal(maskedPhone.startsWith("6285"), true);
  assert.equal(maskedPhone.endsWith("678"), true);
  assert.equal(maskedPhone.includes("*"), true);
});

test("classifyBookingPayment mencegah booking DIBATALKAN atau EXPIRED dianggap lunas", () => {
  assert.equal(classifyBookingPayment("DIBATALKAN", "EXPIRED"), "CLOSED");
  assert.equal(classifyBookingPayment("DIBATALKAN", "SETTLEMENT"), "CLOSED");
  assert.equal(classifyBookingPayment("DITOLAK", "SETTLEMENT"), "CLOSED");
  assert.equal(classifyBookingPayment("MENUNGGU_PEMBAYARAN", "EXPIRED"), "CLOSED");
  assert.equal(classifyBookingPayment("MENUNGGU_PEMBAYARAN", "FAILED"), "CLOSED");
  assert.equal(classifyBookingPayment("MENUNGGU_PEMBAYARAN", "PENDING"), "PENDING");
  assert.equal(classifyBookingPayment("MENUNGGU_KONFIRMASI", "SETTLEMENT"), "PAID");
  assert.equal(classifyBookingPayment("DIKONFIRMASI", "SETTLEMENT"), "PAID");
});

test("getWeekStartWIB menghitung batas awal 7 hari terakhir tepat pukul 00:00 WIB", () => {
  const start = getWeekStartWIB("2026-12-06");
  // 2026-11-30 00:00:00 WIB = 2026-11-29 17:00:00 UTC
  assert.equal(start.toISOString(), "2026-11-29T17:00:00.000Z");
});

test("getCalendarWeekRangeWIB menghitung minggu berjalan dan N minggu ke belakang (Senin-Minggu)", () => {
  const w0 = getCalendarWeekRangeWIB(0, "2026-12-06");
  assert.equal(w0.startIso, "2026-11-30");
  assert.equal(w0.endIso, "2026-12-06");

  const w2 = getCalendarWeekRangeWIB(2, "2026-12-06");
  assert.equal(w2.startIso, "2026-11-16");
  assert.equal(w2.endIso, "2026-11-22");
  assert.equal(w2.start.toISOString(), "2026-11-15T17:00:00.000Z");
  assert.equal(w2.endExclusive.toISOString(), "2026-11-22T17:00:00.000Z");
});

test("parseCustomDateRangeWIB memvalidasi rentang kalender WIB dan buildTransaksiUrl menyusun query", () => {
  const normal = parseCustomDateRangeWIB("2026-12-01", "2026-12-15");
  assert.ok(normal);
  assert.equal(normal.startIso, "2026-12-01");
  assert.equal(normal.endIso, "2026-12-15");
  assert.equal(normal.start.toISOString(), "2026-11-30T17:00:00.000Z");
  assert.equal(normal.endExclusive.toISOString(), "2026-12-15T17:00:00.000Z");

  // Urutan terbalik dinormalisasi & tanggal tunggal didukung
  const reversed = parseCustomDateRangeWIB("2026-12-10", "2026-12-05");
  assert.equal(reversed?.startIso, "2026-12-05");
  assert.equal(reversed?.endIso, "2026-12-10");

  const single = parseCustomDateRangeWIB("2026-12-16", "");
  assert.equal(single?.startIso, "2026-12-16");
  assert.equal(single?.endIso, "2026-12-16");

  // Tanggal tidak valid ditolak
  assert.equal(parseCustomDateRangeWIB("2026-02-31", "2026-03-01")?.startIso, "2026-03-01");
  assert.equal(parseCustomDateRangeWIB("invalid", "2026-99-99"), null);

  assert.equal(
    buildTransaksiUrl({ type: "DP_QRIS", from: "2026-12-01", to: "2026-12-15" }),
    "/admin/transaksi?type=DP_QRIS&from=2026-12-01&to=2026-12-15",
  );
  assert.equal(buildTransaksiUrl({ type: "ALL", week: 2 }), "/admin/transaksi?week=2");
});

test("buildFinancialReportPdf menghasilkan PDF 1.4 valid dengan xref akurat dan multi-halaman", () => {
  const rows = Array.from({ length: 35 }, (_, i) => ({
    invoiceNumber: `INV-20261206-${String(i + 1).padStart(3, "0")}`,
    paymentTypeLabel: i % 2 === 0 ? "Uang Muka (DP)" : "Pelunasan Offline",
    bookingCode: `RMC-20261206-${String(i + 1).padStart(3, "0")}`,
    customerName: `Pelanggan Uji ${i + 1}`,
    paymentMethod: i % 2 === 0 ? "QRIS" : "CASH",
    amountText: "Rp 50.000",
    timeText: "6 Des 2026, 10.00",
  }));

  const bytes = buildFinancialReportPdf({
    storeName: "RimTech Comp",
    storeAddress: "Jl. Raya Cupak Tangah No.54, Padang",
    periodLabel: "7 Hari Terakhir (30 Nov 2026 - 6 Des 2026)",
    typeFilterLabel: "Semua Tipe",
    printedAtText: "6 Des 2026, 23.30 WIB",
    totalOmzetText: "Rp 1.750.000",
    totalDpText: "Rp 900.000",
    totalPelunasanText: "Rp 850.000",
    filteredTotalText: "Rp 1.750.000",
    rows,
  });

  const text = Buffer.from(bytes).toString("latin1");
  assert.equal(text.startsWith("%PDF-1.4\n"), true);
  assert.equal(text.trimEnd().endsWith("%%EOF"), true);
  assert.equal(text.includes("INV-20261206-001"), true);
  assert.equal(text.includes("INV-20261206-035"), true);
  assert.equal(text.includes("Halaman 2 dari 2"), true);

  // Verifikasi offset startxref tepat menunjuk ke "xref"
  const m = text.match(/startxref\n(\d+)\n%%EOF/);
  assert.ok(m);
  const xrefOffset = Number(m[1]);
  assert.equal(text.slice(xrefOffset, xrefOffset + 4), "xref");
});

test("unrepairableSchema memvalidasi alasan dan biaya pengecekan (>= 0)", () => {
  assert.equal(
    unrepairableSchema.safeParse({
      bookingId: 18,
      reason: "abc",
      diagnosticFee: 0,
    }).success,
    false,
  );
  assert.equal(
    unrepairableSchema.safeParse({
      bookingId: 18,
      reason: "IC Power seri tersebut diskontinu",
      diagnosticFee: -5000,
    }).success,
    false,
  );
  assert.equal(
    unrepairableSchema.safeParse({
      bookingId: 18,
      reason: "IC Power seri tersebut diskontinu",
      diagnosticFee: 0,
    }).success,
    true,
  );
  assert.equal(
    unrepairableSchema.safeParse({
      bookingId: 18,
      reason: "Sparepart motherboard tidak tersedia di supplier",
      diagnosticFee: 25000,
    }).success,
    true,
  );
});

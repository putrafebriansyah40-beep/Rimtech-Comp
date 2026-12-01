import { test } from "node:test";
import assert from "node:assert/strict";
import { updateProfileSchema, changePasswordSchema } from "../src/lib/validations";
import { maskName, maskPhone, normalizePhone, classifyBookingPayment } from "../src/lib/utils";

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

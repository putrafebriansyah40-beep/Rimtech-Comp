import { z } from "zod";
import { DROP_OFF_TIMES } from "./constants";

// Validasi skema di sisi server (NFR 4.2 - Sanitasi Input)

const phoneRegex = /^(\+?62|0)8[1-9][0-9]{6,11}$/;

export const bookingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  whatsappNumber: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .refine((v) => phoneRegex.test(v), "Nomor WhatsApp tidak valid (contoh: 081234567890)"),
  email: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || z.email().safeParse(v).success, "Format email tidak valid"),
  laptopBrand: z.string().trim().min(2, "Pilih merek laptop").max(50),
  laptopModel: z.string().trim().min(2, "Tipe/seri laptop wajib diisi").max(100),
  issueDescription: z
    .string()
    .trim()
    .min(10, "Jelaskan keluhan minimal 10 karakter")
    .max(2000, "Keluhan maksimal 2000 karakter"),
  dropOffDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal pengantaran"),
  dropOffTime: z.enum(DROP_OFF_TIMES, { error: "Pilih jam pengantaran" }),
});

export type BookingInput = z.input<typeof bookingSchema>;

export const loginSchema = z.object({
  username: z.string().trim().min(3).max(50),
  password: z.string().min(6).max(100),
});

export const rejectSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  reason: z.string().trim().min(5, "Alasan penolakan minimal 5 karakter").max(1000),
});

export const progressSchema = z
  .object({
    bookingId: z.coerce.number().int().positive(),
    status: z.enum(["SEDANG_DIDIAGNOSA", "SEDANG_DIPERBAIKI", "MENUNGGU_SPAREPART", "SELESAI"]),
    notes: z.string().trim().max(2000).optional(),
    finalCost: z.coerce.number().min(0).max(1_000_000_000).optional(),
  })
  .refine((d) => d.status !== "SELESAI" || (d.finalCost !== undefined && d.finalCost > 0), {
    message: "Biaya akhir wajib diisi saat status Selesai",
    path: ["finalCost"],
  });

export const unrepairableSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  reason: z
    .string()
    .trim()
    .min(5, "Alasan tidak dapat diperbaiki minimal 5 karakter")
    .max(1000, "Alasan maksimal 1000 karakter"),
  diagnosticFee: z.coerce
    .number({ error: "Biaya pengecekan harus berupa angka" })
    .int("Biaya pengecekan harus bilangan bulat")
    .min(0, "Biaya pengecekan minimal Rp 0")
    .max(1_000_000_000, "Biaya pengecekan terlalu besar"),
});

export const settlementSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  method: z.enum(["CASH", "TRANSFER"]),
});

export const slotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  maxCapacity: z.coerce.number().int().min(0).max(50),
  isStoreOpen: z.boolean(),
  notes: z.string().trim().max(255).optional(),
});

export const midtransWebhookSchema = z.object({
  order_id: z.string().min(1).max(100),
  status_code: z.string().min(1).max(10),
  gross_amount: z.string().min(1).max(30),
  signature_key: z.string().min(1).max(256),
  transaction_status: z.string().min(1).max(50),
  transaction_time: z.string().optional(),
  settlement_time: z.string().optional(),
  fraud_status: z.string().optional(),
  payment_type: z.string().optional(),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama tampilan minimal 3 karakter")
    .max(100, "Nama tampilan maksimal 100 karakter"),
  phoneNumber: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((v) => (v ? v.replace(/[\s-]/g, "") : ""))
    .refine(
      (v) => !v || phoneRegex.test(v),
      "Nomor WhatsApp tidak valid (contoh: 081234567890)"
    ),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi").max(128),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter")
      .max(128, "Password baru maksimal 128 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password baru tidak cocok",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Password baru tidak boleh sama dengan password saat ini",
    path: ["newPassword"],
  });

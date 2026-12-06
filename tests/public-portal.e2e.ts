import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("portal pelanggan publik", () => {
  test("beranda menampilkan headline, alamat toko Padang, dan FAQ tertutup default", async ({
    app,
    screen,
  }) => {
    await app.open("/");

    await expect(screen.getByRole("heading", /Servis Laptop Tanpa Antre/i)).toBeVisible();
    await expect(
      screen.getByRole("contentinfo").getByText(/Jl\. Raya Cupak Tangah No\.54/),
    ).toBeVisible();

    const firstFaq = screen.getByRole(
      "button",
      "Mengapa harus reservasi booking online terlebih dahulu?",
      { expanded: false },
    );
    await expect(firstFaq).toBeVisible();

    await firstFaq.tap();

    await expect(
      screen.getByRole("button", "Mengapa harus reservasi booking online terlebih dahulu?", {
        expanded: true,
      }),
    ).toBeVisible();
    await expect(screen.getByText(/teknisi tunggal profesional/i)).toBeVisible();
  });

  test("halaman booking dan API slot memuat jadwal kuota harian", async ({
    app,
    screen,
    request,
  }) => {
    const slotsRes = await request.get("/api/slots");
    expect(slotsRes).toBeOK();

    await app.open("/booking");

    await expect(screen.getByRole("heading", "Formulir Reservasi Servis Laptop")).toBeVisible();
    await expect(screen.getByText("Pilih Jam Pengantaran ke Toko")).toBeVisible();
  });

  test("halaman lacak menampilkan pesan jelas untuk kode booking tidak ditemukan", async ({
    app,
    screen,
    browser,
  }) => {
    await app.open("/lacak");

    await screen.getByPlaceholder(/Masukkan Kode Booking/).fill("RMC-99999999-999");
    await screen.getByRole("button", "Lacak").tap();

    await expect(browser).toHaveURL(/\/lacak\/RMC-99999999-999/);
    await expect(screen.getByRole("heading", "Booking Tidak Ditemukan")).toBeVisible();
  });
});

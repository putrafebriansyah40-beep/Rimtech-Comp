import { test } from "@e2e-dev/web";
import { expect } from "e2e";

test.describe("panel autentikasi admin", () => {
  test("mengalihkan akses panel admin tanpa sesi login ke halaman login", async ({
    app,
    screen,
    browser,
  }) => {
    await app.open("/admin/dashboard");

    await expect(browser).toHaveURL(/\/admin\/login/);
    await expect(screen.getByRole("button", "Masuk ke Dashboard")).toBeVisible();
  });

  test("menolak kredensial login yang salah", async ({ app, screen }) => {
    await app.open("/admin/login");

    await screen.getByPlaceholder("Masukkan username").fill("invalid-user");
    await screen.getByPlaceholder("Masukkan password").fill("salah12345");
    await screen.getByRole("button", "Masuk ke Dashboard").tap();

    await expect(screen.getByText(/Username atau kata sandi tidak cocok/i)).toBeVisible();
  });
});

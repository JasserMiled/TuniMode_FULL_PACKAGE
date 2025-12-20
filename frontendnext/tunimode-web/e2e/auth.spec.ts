import { test, expect } from "@playwright/test";

test("user can log in and access the dashboard", async ({ page }) => {
  await page.route("**/api/csrf-token", (route) =>
    route.fulfill({ json: { csrfToken: "csrf-token" } })
  );
  await page.route("**/auth/me", (route) =>
    route.fulfill({ json: {} })
  );
  await page.route("**/api/auth/login", (route) =>
    route.fulfill({
      status: 200,
      json: {
        user: {
          id: 1,
          name: "Seller One",
          email: "seller@example.com",
          role: "seller",
        },
      },
    })
  );
  await page.route("**/api/listings**", (route) =>
    route.fulfill({ json: [] })
  );

  await page.goto("/auth/login");
  await page.getByPlaceholder("Email").fill("seller@example.com");
  await page.getByPlaceholder("Mot de passe").fill("password");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(page).toHaveURL(/\/$/);

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: /Tableau de bord vendeur/i })).toBeVisible();
});

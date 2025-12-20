import { test, expect } from "@playwright/test";

test("seller creates a listing and sees it in dashboard", async ({ page }) => {
  await page.route("**/api/csrf-token", (route) =>
    route.fulfill({ json: { csrfToken: "csrf-token" } })
  );
  await page.route("**/auth/me", (route) =>
    route.fulfill({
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
  await page.route("**/api/categories/tree", (route) =>
    route.fulfill({ json: [{ id: 1, name: "Vêtements" }] })
  );
  await page.route("**/api/colors", (route) =>
    route.fulfill({ json: [{ id: 1, name: "Rouge", hex: "#ff0000" }] })
  );
  await page.route("**/api/sizes?category_id=1", (route) =>
    route.fulfill({ json: [{ label: "M" }] })
  );
  await page.route("**/api/listings", (route) => {
    if (route.request().method() === "POST") {
      return route.fulfill({ status: 201, json: {} });
    }
    return route.fulfill({ json: [] });
  });
  await page.route("**/api/users/1/listings**", (route) =>
    route.fulfill({
      json: [
        {
          id: 99,
          title: "Chemise",
          description: "Chemise légère",
          price: 99,
          city: "Tunis",
          status: "active",
          sizes: ["M"],
          colors: ["Rouge"],
          sellerId: 1,
        },
      ],
    })
  );

  await page.goto("/listing/new");

  await page.getByLabel("Titre").fill("Chemise");
  await page.getByLabel("Description").fill("Chemise légère");
  await page.getByLabel("Prix (TND)").fill("99");
  await page.getByLabel("Ville").fill("Tunis");
  await page.getByLabel("Catégorie").selectOption("1");
  await page.getByRole("button", { name: "M" }).click();
  await page.getByRole("button", { name: "Rouge" }).click();
  await page.getByRole("button", { name: /Publier l'annonce/i }).click();

  await expect(page).toHaveURL(/dashboard\/listings/);
  await expect(page.getByText("Chemise")).toBeVisible();
});

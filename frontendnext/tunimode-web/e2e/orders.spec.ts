import { test, expect } from "@playwright/test";

const listingId = 123;

test("client places an order and sees it in purchases", async ({ page }) => {
  await page.route("**/api/csrf-token", (route) =>
    route.fulfill({ json: { csrfToken: "csrf-token" } })
  );
  await page.route("**/auth/me", (route) =>
    route.fulfill({
      json: {
        user: {
          id: 2,
          name: "Client One",
          email: "client@example.com",
          role: "client",
        },
      },
    })
  );
  await page.route(`**/api/listings/${listingId}`, (route) =>
    route.fulfill({
      json: {
        id: listingId,
        title: "Robe d'été",
        description: "Belle robe",
        price: 120,
        city: "Tunis",
        status: "active",
        sizes: ["M"],
        colors: ["Bleu"],
        sellerId: 1,
        images: [],
        deliveryAvailable: true,
      },
    })
  );
  await page.route("**/api/orders", (route) =>
    route.fulfill({ status: 200, json: { id: 77 } })
  );
  await page.route("**/api/orders/buyer", (route) =>
    route.fulfill({
      json: [
        {
          id: 77,
          listing_id: listingId,
          listingId,
          listingTitle: "Robe d'été",
          status: "pending",
          quantity: 1,
          price: 120,
        },
      ],
    })
  );

  await page.goto(`/listing/${listingId}`);
  await page.getByRole("button", { name: "Commander" }).click();
  await page.getByLabel("Retrait").check();
  await page.getByRole("button", { name: "Valider" }).click();

  await expect(page).toHaveURL(/\/orders/);
  await expect(page.getByText("Robe d'été")).toBeVisible();
});

test("seller confirms an incoming order", async ({ page }) => {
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
  await page.route("**/api/orders/me/seller", (route) =>
    route.fulfill({
      json: [
        {
          id: 77,
          listingTitle: "Robe d'été",
          clientName: "Client One",
          status: "pending",
        },
      ],
    })
  );
  await page.route("**/api/orders/77/status", (route) =>
    route.fulfill({
      json: {
        id: 77,
        status: "confirmed",
      },
    })
  );

  await page.goto("/dashboard/orders/requests");
  await expect(page.getByText("Robe d'été")).toBeVisible();

  await page.getByRole("button", { name: "Accepter" }).click();

  await expect(page.getByRole("button", { name: "Accepter" })).toBeVisible();
});

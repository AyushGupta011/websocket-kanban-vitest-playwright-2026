import { test, expect } from "@playwright/test";

test.describe("Dashboard Graph", () => {
    test.beforeEach(async ({ page, request }) => {
        await request.delete("http://localhost:5000/tasks");
        await page.goto("/");
    });

    test("should display the task distribution chart", async ({ page }) => {
        const canvas = page.locator("canvas");
        await expect(canvas).toBeVisible();

        await page.getByRole("button", { name: "+ New Task" }).click();
        await page.getByPlaceholder("e.g. Redesign Landing Page").fill("Graph Task");
        await page.getByRole("button", { name: "Create" }).click();

        await expect(canvas).toBeVisible();
        await expect(page.getByRole("heading", { name: "Progress" })).toBeVisible();
    });
});

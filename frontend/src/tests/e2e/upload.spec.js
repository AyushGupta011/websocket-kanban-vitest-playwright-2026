import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

test.describe("File Upload", () => {
    test.beforeEach(async ({ page, request }) => {
        // Reset backend
        await request.delete("http://localhost:5000/tasks");
        await page.goto("/");
    });

    test("should upload a file and display the attachment link", async ({ page }) => {
        const taskTitle = `Upload-Task-${Date.now()}`;

        // Create dummy file
        const filePath = path.resolve("test-upload.txt");
        fs.writeFileSync(filePath, "This is a test upload file content.");

        try {
            // Open modal
            await page.getByRole("button", { name: "+ New Task" }).click();
            await page.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);

            // Upload file
            const fileInput = page.locator('input[type="file"]');
            await fileInput.setInputFiles(filePath);

            await expect(page.getByText("View Attachment")).toBeVisible();

            // Create Task
            await page.getByRole("button", { name: "Create" }).click();

            // Verify Task Card has attachment indicator
            const taskCard = page.locator(".task-card").filter({ hasText: taskTitle });
            await expect(taskCard).toBeVisible();
            await expect(taskCard.getByText("Attachment", { exact: false })).toBeVisible();

        } finally {
            // Cleanup
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
    });

    test("should show error on failed upload", async ({ page }) => {
        const filePath = path.resolve("test-fail.txt");
        fs.writeFileSync(filePath, "Fail content");

        try {
            // Mock upload failure
            await page.route("**/upload", route => route.abort("failed"));

            // Setup dialog listener
            const dialogPromise = page.waitForEvent('dialog');

            await page.getByRole("button", { name: "+ New Task" }).click();

            const fileInput = page.locator('input[type="file"]');
            await fileInput.setInputFiles(filePath);

            const dialog = await dialogPromise;
            expect(dialog.message()).toContain("File upload failed");
            await dialog.dismiss();
        } finally {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
    });
});

import { test, expect } from "@playwright/test";

test.describe("Real-time Synchronization", () => {
    test.beforeEach(async ({ request }) => {
        // Reset backend state
        await request.delete("http://localhost:5000/tasks");
    });

    test("should sync tasks between two clients", async ({ browser }) => {
        // Create two isolated browser contexts
        const context1 = await browser.newContext();
        const context2 = await browser.newContext();

        const page1 = await context1.newPage();
        const page2 = await context2.newPage();

        // Navigate both pages to the app
        await page1.goto("http://localhost:3000");
        await page2.goto("http://localhost:3000");

        // Verify initial state
        await expect(page1.getByText("Project Board")).toBeVisible();
        await expect(page2.getByText("Project Board")).toBeVisible();

        const taskTitle = `Sync-Task-${Date.now()}`;

        // User A (page1) creates a task
        await page1.getByRole("button", { name: "+ New Task" }).click();
        await page1.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);
        await page1.getByRole("button", { name: "Create" }).click();

        // User A sees the task
        await expect(page1.getByText(taskTitle)).toBeVisible();

        // User B (page2) should see the task appear automatically
        await expect(page2.getByText(taskTitle)).toBeVisible();

        // User B moves the task to "In Progress"
        const taskCard = page2.getByText(taskTitle);
        const inProgressColumn = page2.locator('.column').filter({ hasText: 'In Progress' });

        await taskCard.dragTo(inProgressColumn);

        await expect(page1.getByText(taskTitle)).toBeVisible();

        // Cleanup
        await context1.close();
        await context2.close();
    });
});

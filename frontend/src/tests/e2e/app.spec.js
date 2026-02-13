import { test, expect } from "@playwright/test";

test.describe("Kanban Board E2E", () => {
    test.beforeEach(async ({ page, request }) => {
        await request.delete("http://localhost:5000/tasks");
        await page.goto("/");
    });

    test("should display the kanban board title", async ({ page }) => {
        await expect(page.getByText("Project Board")).toBeVisible();
    });

    test("should create a new task", async ({ page }) => {
        const taskTitle = `Task-${Date.now()}`;
        await page.getByRole("button", { name: "+ New Task" }).click();
        await expect(page.getByText("Create New Task")).toBeVisible();

        await page.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);
        await page.getByPlaceholder("Add details about this task...").fill("This is a test task");
        await page.locator("#priority").selectOption("High");


        await page.getByRole("button", { name: "Create" }).click();

        await expect(page.getByText(taskTitle)).toBeVisible();
        await expect(page.getByText("High").first()).toBeVisible();
    });

    test("should move a task", async ({ page }) => {
        const taskTitle = `Move-Task-${Date.now()}`;

        await page.getByRole("button", { name: "+ New Task" }).click();
        await page.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);
        await page.getByRole("button", { name: "Create" }).click();

        const taskCard = page.getByText(taskTitle);
        await expect(taskCard).toBeVisible();


        const toDoColumn = page.locator('.column').filter({ hasText: 'To Do' });
        const inProgressColumn = page.locator('.column').filter({ hasText: 'In Progress' });

        await taskCard.dragTo(inProgressColumn);
    });

    test("should update a task", async ({ page }) => {
        const taskTitle = `Update-Task-${Date.now()}`;
        const updatedTitle = `Changed-Task-${Date.now()}`; 

        // Create Task
        await page.getByRole("button", { name: "+ New Task" }).click();
        await page.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);
        await page.getByRole("button", { name: "Create" }).click();

        // Click to Edit
        await page.getByText(taskTitle, { exact: true }).click();
        await expect(page.getByText("Edit Task")).toBeVisible();

        // Update Title, Priority, and Category
        await page.getByPlaceholder("e.g. Redesign Landing Page").fill(updatedTitle);
        await page.locator("#priority").selectOption("High");
        await page.locator("#category").selectOption("Bug");

        await page.getByRole("button", { name: "Update" }).click();

        // Wait for modal to close
        await expect(page.getByText("Edit Task")).not.toBeVisible();

        // Verify Update
        await expect(page.getByText(updatedTitle)).toBeVisible();
        await expect(page.getByText(taskTitle, { exact: true })).not.toBeVisible();

        const card = page.locator(".task-card").filter({ hasText: updatedTitle });
        await expect(card).toContainText("High");
        await expect(card).toContainText("Bug");
    });

    test("should delete a task", async ({ page }) => {
        const taskTitle = `Delete-Task-${Date.now()}`;
        await page.getByRole("button", { name: "+ New Task" }).click();
        await page.getByPlaceholder("e.g. Redesign Landing Page").fill(taskTitle);
        await page.getByRole("button", { name: "Create" }).click();

        const taskCard = page.getByText(taskTitle);
        await taskCard.click();

        await expect(page.getByText("Edit Task")).toBeVisible();


    });
});

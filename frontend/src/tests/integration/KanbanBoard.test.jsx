import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";


const { mockSocket } = vi.hoisted(() => {
    return {
        mockSocket: {
            on: vi.fn(),
            off: vi.fn(),
            emit: vi.fn(),
            connect: vi.fn(),
        }
    };
});

vi.mock("socket.io-client", () => ({
    io: vi.fn(() => mockSocket),
}));

vi.mock("../../components/Dashboard", () => ({
    default: () => <div data-testid="dashboard">Dashboard</div>
}));

import KanbanBoard from "../../components/KanbanBoard";


const TestWrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

global.confirm = vi.fn(() => true);

describe("KanbanBoard Integration", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("fetches tasks on mount", () => {
        render(
            <TestWrapper>
                <KanbanBoard />
            </TestWrapper>
        );

        expect(mockSocket.on).toHaveBeenCalledWith("connect", expect.any(Function));
        expect(mockSocket.on).toHaveBeenCalledWith("sync:tasks", expect.any(Function));
    });

    it("renders tasks from socket", async () => {
        const mockTasks = [
            { id: "1", title: "Task A", status: "To Do" },
            { id: "2", title: "Task B", status: "Done" }
        ];

        let taskSyncCallback;
        mockSocket.on.mockImplementation((event, callback) => {
            if (event === "sync:tasks") {
                taskSyncCallback = callback;
            }
        });

        render(
            <TestWrapper>
                <KanbanBoard />
            </TestWrapper>
        );

        // Manually update tasks
        if (taskSyncCallback) {
            await act(async () => {
                taskSyncCallback(mockTasks);
            });
        }

        expect(await screen.findByText("Task A")).toBeInTheDocument();
        expect(await screen.findByText("Task B")).toBeInTheDocument();
    });

    it("emits task:create event when adding a task", async () => {
        render(
            <TestWrapper>
                <KanbanBoard />
            </TestWrapper>
        );

        // Open Modal
        fireEvent.click(screen.getByText("+ New Task"));

        // Fill Form
        fireEvent.change(screen.getByLabelText("Title"), { target: { value: "New Integration Task" } });
        fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Description here" } });
        fireEvent.change(screen.getByLabelText("Priority"), { target: { value: "High" } });

        // Submit
        fireEvent.click(screen.getByText("Create"));

        expect(mockSocket.emit).toHaveBeenCalledWith("task:create", expect.objectContaining({
            title: "New Integration Task",
            description: "Description here",
            priority: "High"
        }));
    });

    it("emits task:update event when editing a task", async () => {
        const mockTasks = [{ id: "1", title: "Task to Edit", status: "To Do" }];

        let taskSyncCallback;
        mockSocket.on.mockImplementation((event, callback) => {
            if (event === "sync:tasks") {
                taskSyncCallback = callback;
            }
        });

        render(
            <TestWrapper>
                <KanbanBoard />
            </TestWrapper>
        );

        // Manually update tasks
        if (taskSyncCallback) {
            await act(async () => {
                taskSyncCallback(mockTasks);
            });
        }

        // Click task to edit
        fireEvent.click(await screen.findByText("Task to Edit"));

        // Change title
        fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Updated Task Title" } });

        // Save
        fireEvent.click(screen.getByText("Update"));

        expect(mockSocket.emit).toHaveBeenCalledWith("task:update", expect.objectContaining({
            id: "1",
            title: "Updated Task Title"
        }));
    });

    it("emits task:delete event when deleting a task", async () => {
        const mockTasks = [{ id: "1", title: "Task to Delete", status: "To Do" }];

        let taskSyncCallback;
        mockSocket.on.mockImplementation((event, callback) => {
            if (event === "sync:tasks") {
                taskSyncCallback = callback;
            }
        });

        render(
            <TestWrapper>
                <KanbanBoard />
            </TestWrapper>
        );

        // Manually update tasks
        if (taskSyncCallback) {
            await act(async () => {
                taskSyncCallback(mockTasks);
            });
        }

        // Click task to open modal
        fireEvent.click(await screen.findByText("Task to Delete"));

        // Click Delete
        fireEvent.click(screen.getByText("Delete"));

        expect(window.confirm).toHaveBeenCalled();
        expect(mockSocket.emit).toHaveBeenCalledWith("task:delete", "1");
    });

});

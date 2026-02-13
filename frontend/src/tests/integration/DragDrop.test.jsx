import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

// Mock socket.io-client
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

// Mock Dashboard
vi.mock("../../components/Dashboard", () => ({
    default: () => <div data-testid="dashboard">Dashboard</div>
}));

// Mock Column to expose onMoveTask
vi.mock("../../components/Column", () => ({
    default: ({ title, status, tasks, onMoveTask }) => (
        <div data-testid={`column-${status}`}>
            <h2>{title}</h2>
            <button
                data-testid={`move-btn-${status}`}
                onClick={() => onMoveTask("1", status)}
            >
                Move Task 1 Here
            </button>
            {tasks.map(t => <div key={t.id}>{t.title}</div>)}
        </div>
    )
}));

import KanbanBoard from "../../components/KanbanBoard";

const TestWrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

describe("Drag and Drop Logic Integration", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("emits task:move event when a task is moved to a different column", async () => {
        const mockTasks = [{ id: "1", title: "Task to Move", status: "To Do" }];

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

     
        if (taskSyncCallback) {
            await act(async () => {
                taskSyncCallback(mockTasks);
            });
        }

        expect(screen.getByText("Task to Move")).toBeInTheDocument();

      
        fireEvent.click(screen.getByTestId("move-btn-In Progress"));

       
        expect(mockSocket.emit).toHaveBeenCalledWith("task:move", expect.objectContaining({
            taskId: "1",
            newStatus: "In Progress"
        }));
    });
});

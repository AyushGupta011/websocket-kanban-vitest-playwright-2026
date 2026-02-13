import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Column from "../../components/Column";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";


const TestWrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

describe("Column Component", () => {
    const mockTasks = [
        { id: "1", title: "Task 1", status: "To Do" },
        { id: "2", title: "Task 2", status: "To Do" }
    ];

    const mockHandlers = {
        onMoveTask: vi.fn(),
        onEditTask: vi.fn(),
        onDeleteTask: vi.fn()
    };

    it("renders column title and task count", () => {
        render(
            <TestWrapper>
                <Column title="To Do" status="To Do" tasks={mockTasks} {...mockHandlers} />
            </TestWrapper>
        );

        expect(screen.getByText("To Do")).toBeInTheDocument();
        expect(screen.getByText("2")).toBeInTheDocument();
    });

    it("renders all tasks in the column", () => {
        render(
            <TestWrapper>
                <Column title="To Do" status="To Do" tasks={mockTasks} {...mockHandlers} />
            </TestWrapper>
        );

        expect(screen.getByText("Task 1")).toBeInTheDocument();
        expect(screen.getByText("Task 2")).toBeInTheDocument();
    });
});

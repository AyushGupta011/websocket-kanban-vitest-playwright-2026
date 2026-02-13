import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import TaskCard from "../../components/TaskCard";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";


const TestWrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

describe("TaskCard Component", () => {
    const mockTask = {
        id: "1",
        title: "Test Task",
        priority: "High",
        category: "Bug",
        fileUrl: "http://example.com/file.png"
    };

    const mockOnEdit = vi.fn();
    const mockOnDelete = vi.fn();

    it("renders task details correctly", () => {
        render(
            <TestWrapper>
                <TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
            </TestWrapper>
        );

        expect(screen.getByText("Test Task")).toBeInTheDocument();
        expect(screen.getByText("High")).toBeInTheDocument();
        expect(screen.getByText("Bug")).toBeInTheDocument();
        expect(screen.getByText("Attachment")).toBeInTheDocument();
    });

    it("calls onEdit when clicked", () => {
        render(
            <TestWrapper>
                <TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
            </TestWrapper>
        );

        fireEvent.click(screen.getByText("Test Task"));
        expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
    });

    it("applies correct priority class", () => {
        const { container } = render(
            <TestWrapper>
                <TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
            </TestWrapper>
        );

        expect(container.querySelector(".priority-high")).toBeInTheDocument();
    });
});

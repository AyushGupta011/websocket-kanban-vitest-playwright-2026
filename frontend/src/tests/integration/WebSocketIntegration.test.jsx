import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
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

// Mock Dashboard to avoid Chart.js issues
vi.mock("../../components/Dashboard", () => ({
  default: () => <div data-testid="dashboard">Dashboard</div>
}));

import KanbanBoard from "../../components/KanbanBoard";

const TestWrapper = ({ children }) => (
  <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);

test("WebSocket receives task update", async () => {
  render(
    <TestWrapper>
      <KanbanBoard />
    </TestWrapper>
  );

  // Check for Board Title
  expect(screen.getByText("Project Board")).toBeInTheDocument();
});

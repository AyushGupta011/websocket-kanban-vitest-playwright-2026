import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import Column from "./Column";
import TaskModal from "./TaskModal";
import Dashboard from "./Dashboard";
const api = import.meta.env.VITE_API_URL || "http://localhost:5000"
const socket = io(api);

const KanbanBoard = () => {
    const [tasks, setTasks] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    useEffect(() => {
        socket.on("connect", () => {
            console.log("Connected to server");
        });

        socket.on("sync:tasks", (syncedTasks) => {
            setTasks(syncedTasks);
        });

        return () => {
            socket.off("connect");
            socket.off("sync:tasks");
        };
    }, []);

    const handleAddTask = () => {
        setEditingTask(null);
        setIsModalOpen(true);
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const handleSaveTask = (taskData) => {
        if (taskData.id) {
            socket.emit("task:update", taskData);
        } else {
            socket.emit("task:create", taskData);
        }
    };

    const handleMoveTask = (taskId, newStatus) => {
        socket.emit("task:move", { taskId, newStatus });
    };

    const handleDeleteTask = (task) => {
        if (window.confirm("Are you sure you want to delete this task?")) {
            socket.emit("task:delete", task.id);
        }
    }

    const columns = ["To Do", "In Progress", "Done"];

    return (
        <div className="app-container">
            <h1>websocket kanban board</h1>
            <div className="board-header">
                <div className="header-content">
                    <h1>Project Board</h1>
                    <p className="status-text">STATUS: ONLINE</p>
                </div>
                <div className="header-actions">
                    <Dashboard tasks={tasks} />
                    <button className="primary" onClick={handleAddTask}>
                        + New Task
                    </button>
                </div>
            </div>

            <div className="kanban-board">
                {columns.map((column) => (
                    <Column
                        key={column}
                        title={column}
                        status={column}
                        tasks={tasks.filter((task) => task.status === column || (!task.status && column === 'To Do'))} // Default to 'To Do' if no status
                        onMoveTask={handleMoveTask}
                        onEditTask={handleEditTask}
                        onDeleteTask={handleDeleteTask}
                    />
                ))}
            </div>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                task={editingTask}
            />
        </div>
    );
};

export default KanbanBoard;

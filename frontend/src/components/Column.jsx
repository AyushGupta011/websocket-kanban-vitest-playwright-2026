import React from "react";
import { useDrop } from "react-dnd";
import TaskCard from "./TaskCard";

const Column = ({ title, status, tasks, onMoveTask, onEditTask, onDeleteTask }) => {
    const [{ isOver }, drop] = useDrop(() => ({
        accept: "TASK",
        drop: (item) => onMoveTask(item.id, status),
        collect: (monitor) => ({
            isOver: !!monitor.isOver(),
        }),
    }));

    return (
        <div
            ref={drop}
            className="column"
            style={{
                boxShadow: isOver ? '0 0 0 2px var(--primary-color)' : 'var(--shadow-lg)',
                backgroundColor: isOver ? 'rgba(30, 41, 59, 0.9)' : undefined
            }}
        >
            <div className="column-header">
                <span>{title}</span>
                <span className="count">{tasks.length}</span>
            </div>
            <div className="task-list">
                {tasks.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                    />
                ))}
            </div>
        </div>
    );
};

export default Column;

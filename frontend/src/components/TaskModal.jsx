import React, { useState, useEffect } from "react";
const api = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TaskModal = ({ isOpen, onClose, onSave, onDelete, task }) => {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "Medium",
        category: "Feature",
        fileUrl: "",
    });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (task) {
            setFormData({
                title: task.title || "",
                description: task.description || "",
                priority: task.priority || "Medium",
                category: task.category || "Feature",
                fileUrl: task.fileUrl || "",
            });
        } else {
            setFormData({
                title: "",
                description: "",
                priority: "Medium",
                category: "Feature",
                fileUrl: "",
            });
        }
    }, [task, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        setUploading(true);
        try {
            const response = await fetch(`${api}/upload`, {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            setFormData((prev) => ({ ...prev, fileUrl: data.url }));
        } catch (error) {
            console.error("Upload failed", error);
            alert("File upload failed");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, id: task ? task.id : undefined });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2 style={{ marginTop: 0, marginBottom: '24px' }}>{task ? "Edit Task" : "Create New Task"}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Title</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Redesign Landing Page"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Add details about this task..."
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label htmlFor="priority">Priority</label>
                            <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label htmlFor="category">Category</label>
                            <select id="category" name="category" value={formData.category} onChange={handleChange}>
                                <option value="Bug">Bug</option>
                                <option value="Feature">Feature</option>
                                <option value="Enhancement">Enhancement</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Attachment</label>
                        <div style={{ position: 'relative', overflow: 'hidden', display: 'inline-block' }}>
                            <button type="button" className="secondary" style={{ padding: '8px 12px', fontSize: '0.8rem' }}>
                                {uploading ? 'Uploading...' : 'Choose File'}
                            </button>
                            <input
                                type="file"
                                onChange={handleFileChange}
                                style={{ position: 'absolute', left: 0, top: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                            />
                        </div>
                        {formData.fileUrl && (
                            <div style={{ marginTop: '5px' }}>
                                <a href={formData.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--secondary-color)', textDecoration: 'none', fontSize: '0.9rem' }}>
                                    View Attachment
                                </a>
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: '32px' }}>
                        <button type="button" onClick={onClose} className="secondary">
                            Cancel
                        </button>
                        {task && (
                            <button type="button" onClick={() => { onDelete(task); onClose(); }} className="danger">
                                Delete
                            </button>
                        )}
                        <button type="submit" className="primary" disabled={uploading}>
                            {task ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;

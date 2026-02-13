const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
})
const upload = multer({ storage });

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

let tasks = [];
const baseurl = process.env.BASE_URL || "http://localhost:5000"
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  const fileUrl = `${baseurl}/uploads/${req.file.filename}`;
  res.json({ url: fileUrl, filename: req.file.filename });
});

app.delete("/tasks", (req, res) => {
  tasks = [];
  io.emit("sync:tasks", tasks);
  res.status(204).send();
});

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.emit("sync:tasks", tasks);

  socket.on("task:create", (task) => {
    const newTask = { ...task, id: Date.now().toString() };
    tasks.push(newTask);
    io.emit("sync:tasks", tasks);
  });

  socket.on("task:update", (updatedTask) => {
    tasks = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
    io.emit("sync:tasks", tasks);
  });

  socket.on("task:move", ({ taskId, newStatus }) => {
    tasks = tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));
    io.emit("sync:tasks", tasks);
  });

  socket.on("task:delete", (taskId) => {
    tasks = tasks.filter((t) => t.id !== taskId);
    io.emit("sync:tasks", tasks);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});
app.get("/health", (req, res) => {
  res.json({ message: "Server is running" });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

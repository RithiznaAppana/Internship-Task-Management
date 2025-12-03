// server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// -------------------- MongoDB Connection --------------------

mongoose.connect('mongodb+srv://appanarithizna_db_user:1DulZ5tQ4pLAB67B@cluster0.oqpiaeh.mongodb.net/?appName=Cluster0')
.then(() => console.log("Connected to MongoDB database"))
.catch(err => console.error("MongoDB connection error:", err));

// -------------------- Mongoose Models --------------------

// Student model
const StudentSchema = new mongoose.Schema({
    name: String,
    email: String,
    course: String
});

const Student = mongoose.model("Student", StudentSchema);

// Task model
const TaskSchema = new mongoose.Schema({
    title: String,
    description: String,
    due_date: Date,
    status: { type: String, default: "Pending" },
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student" }
});

const Task = mongoose.model("Task", TaskSchema);


// -------------------- API ROUTES --------------------

// GET all students
app.get("/api/students", async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// POST add student
app.post("/api/students", async (req, res) => {
    const student = new Student(req.body);
    const saved = await student.save();
    res.json(saved);
});

// GET all tasks
app.get("/api/tasks", async (req, res) => {
    const tasks = await Task.find().populate("student_id", "name");
    res.json(tasks);
});

// POST add task
app.post("/api/tasks", async (req, res) => {
    const task = new Task(req.body);
    const saved = await task.save();
    res.json(saved);
});

// PUT update task status
app.put("/api/tasks/:id/status", async (req, res) => {
    await Task.findByIdAndUpdate(req.params.id, { status: req.body.status });
    res.json({ message: "Status updated successfully" });
});

// DELETE delete task
app.delete("/api/tasks/:id", async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted successfully" });
});

// Start Server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

// app.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Task = require('./models/Tasks');

const app = express();

// 1. --- MongoDB Connection ---

const MONGO_URI = 'mongodb://127.0.0.1:27017/task_app'; // change if using Atlas

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// 2. --- App Config ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// for reading form data (POST body)
app.use(express.urlencoded({ extended: true }));

// serve static files (CSS, images, JS)
app.use(express.static(path.join(__dirname, 'public')));

// 3. --- Routes ---

// GET / - show all tasks
app.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.render('index', { tasks });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading tasks');
  }
});

// GET /tasks/new - show form to create a new task
app.get('/tasks/new', (req, res) => {
  res.render('new');
});

// POST /tasks - create a new task in the database
app.post('/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;

    await Task.create({ title, description });

    // after saving, redirect back to home page
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating task');
  }
});

// Simple delete route (optional)
app.post('/tasks/:id/delete', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting task');
  }
});

// 4. --- Start Server ---
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

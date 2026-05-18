const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

const VALID_PRIORITIES = ['alta', 'media', 'baja'];

// In-memory storage
let tasks = [
  { id: 1, text: 'Aprender React', completed: false, priority: 'media' },
  { id: 2, text: 'Construir una API con Express', completed: false, priority: 'alta' },
];
let nextId = 3;

// GET /tasks - List all tasks
app.get('/tasks', (req, res) => {
  res.json(tasks);
});

// POST /tasks - Create a new task
app.post('/tasks', (req, res) => {
  console.log('[POST /tasks] body recibido:', req.body);

  const { text, priority = 'media' } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'El texto de la tarea es requerido.' });
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'La prioridad debe ser alta, media o baja.' });
  }

  const newTask = {
    id: nextId++,
    text: text.trim(),
    completed: false,
    priority,
  };

  console.log('[POST /tasks] tarea creada:', newTask);
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PATCH /tasks/:id - Toggle task completion
app.patch('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: 'Tarea no encontrada.' });
  }

  task.completed = !task.completed;
  res.json(task);
});

// DELETE /tasks/:id - Delete a task
app.delete('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Tarea no encontrada.' });
  }

  tasks.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

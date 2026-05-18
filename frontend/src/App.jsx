import { useState, useEffect } from 'react';

const API_URL = '/tasks';

const PRIORITY_LABELS = { alta: 'Alta', media: 'Media', baja: 'Baja' };

const PRIORITY_STYLES = {
  alta:  { borderLeftColor: '#ef4444', background: '#fff5f5' },
  media: { borderLeftColor: '#eab308', background: '#fefce8' },
  baja:  { borderLeftColor: '#22c55e', background: '#f0fdf4' },
};

const BADGE_STYLES = {
  alta:  { background: '#fee2e2', color: '#b91c1c' },
  media: { background: '#fef9c3', color: '#854d0e' },
  baja:  { background: '#dcfce7', color: '#166534' },
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState('media');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Error al cargar las tareas');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addTask(e) {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Read priority directly from the form element as a safety net
    const formPriority = e.target.elements['priority'].value;
    const resolvedPriority = formPriority || priority;

    console.log('Enviando tarea:', { text: inputText, priority: resolvedPriority });

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, priority: resolvedPriority }),
      });
      if (!res.ok) throw new Error('Error al agregar la tarea');
      const newTask = await res.json();
      console.log('Tarea creada:', newTask);
      setTasks((prev) => [...prev, newTask]);
      setInputText('');
      setPriority('media');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Error al actualizar la tarea');
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar la tarea');
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const pending = tasks.filter((t) => !t.completed).length;

  return (
    <div className="container">
      <header>
        <h1>📝 Gestor de Tareas</h1>
        <p className="subtitle">
          {pending} tarea{pending !== 1 ? 's' : ''} pendiente{pending !== 1 ? 's' : ''}
        </p>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          ⚠️ {error}
          <button onClick={() => setError(null)} aria-label="Cerrar error">✕</button>
        </div>
      )}

      <form onSubmit={addTask} className="add-form">
        <input
          type="text"
          name="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escribe una nueva tarea..."
          aria-label="Nueva tarea"
          maxLength={200}
        />
        <select
          name="priority"
          value={priority}
          onChange={(e) => {
            console.log('priority changed:', e.target.value);
            setPriority(e.target.value);
          }}
          aria-label="Prioridad de la tarea"
          className="priority-select"
        >
          <option value="alta">Alta 🔴</option>
          <option value="media">Media 🟡</option>
          <option value="baja">Baja 🟢</option>
        </select>
        <button type="submit" disabled={!inputText.trim()}>
          Agregar
        </button>
      </form>

      {loading ? (
        <p className="loading">Cargando tareas...</p>
      ) : tasks.length === 0 ? (
        <p className="empty">No hay tareas. ¡Agrega una arriba!</p>
      ) : (
        <ul className="task-list" role="list">
          {tasks.map((task) => {
            const p = task.priority || 'media';
            return (
              <li
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
                style={PRIORITY_STYLES[p]}
              >
                <button
                  className="toggle-btn"
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
                  title={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
                >
                  {task.completed ? '✅' : '⬜'}
                </button>
                <span className="task-text">{task.text}</span>
                <span
                  className="priority-badge"
                  style={BADGE_STYLES[p]}
                  aria-label={`Prioridad ${PRIORITY_LABELS[p]}`}
                >
                  {PRIORITY_LABELS[p]}
                </span>
                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Eliminar tarea: ${task.text}`}
                  title="Eliminar tarea"
                >
                  🗑️
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

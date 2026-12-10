import { useState, useEffect } from 'react';
import TaskList from './components/TaskList';
import TaskDialog from './components/TaskDialog';

const API_URL = 'http://localhost:3000/tasks';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');
  const [panelState, setPanelState] = useState({
    mode: 'create',
    selectedTask: null
  });

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setApiStatus('checking');
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Błąd połączenia z API');
        const data = await res.json();
        setTasks(data);
        setApiStatus('online');
      } catch (err) {
        setError(err.message);
        setApiStatus('offline');
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const resetToCreateMode = () => {
    setPanelState({ mode: 'create', selectedTask: null });
  };

  const handleConfirm = async (formData) => {
    try {
      if (panelState.mode === 'create') {
        const { id, ...payload } = formData;
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Błąd podczas dodawania');
        const created = await res.json();
        setTasks((prev) => [...prev, created]);
      }

      if (panelState.mode === 'edit') {
        const res = await fetch(`${API_URL}/${formData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error('Błąd podczas edycji');
        const updated = await res.json();
        setTasks((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }

      if (panelState.mode === 'delete') {
        const res = await fetch(`${API_URL}/${formData.id}`, {
          method: 'DELETE'
        });
        if (!res.ok) throw new Error('Błąd podczas usuwania');
        setTasks((prev) => prev.filter((item) => item.id !== formData.id));
      }

      setApiStatus('online');
      setError('');
      resetToCreateMode();
    } catch (err) {
      setApiStatus('offline');
      setError(err.message);
    }
  };

  const statusConfig = {
    checking: {
      label: 'API: Sprawdzanie...',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500 animate-pulse'
    },
    online: {
      label: 'API: Online',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500'
    },
    offline: {
      label: 'API: Offline',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      dot: 'bg-rose-500'
    }
  }[apiStatus];

  return (
    <div className="min-h-screen w-full bg-slate-100 flex flex-col">
      <header className="w-full bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lista Zadań</h1>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${statusConfig.badge}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />
          {statusConfig.label}
        </div>
      </header>

      <div className="flex-1 w-full p-6 flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-1/4 shrink-0">
          <TaskDialog
            mode={panelState.mode}
            task={panelState.selectedTask}
            onCancelEditOrDelete={resetToCreateMode}
            onConfirm={handleConfirm}
          />
        </aside>

        <main className="w-full lg:w-3/4">
          {error && (
            <div className="mb-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
              Pobieranie danych...
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              onEdit={(task) => setPanelState({ mode: 'edit', selectedTask: task })}
              onDelete={(task) => setPanelState({ mode: 'delete', selectedTask: task })}
            />
          )}
        </main>
      </div>
    </div>
  );
}
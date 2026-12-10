import { useState, useEffect } from 'react';

export default function TaskDialog({ mode, task, onCancelEditOrDelete, onConfirm }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('Nowe');
  const [error, setError] = useState('');

  useEffect(() => {
    if (task && (mode === 'edit' || mode === 'delete')) {
      setTitle(task.title);
      setCategory(task.category);
      setStatus(task.status);
    } else {
      setTitle('');
      setCategory('');
      setStatus('Nowe');
    }
    setError('');
  }, [mode, task]);

  const isCreateMode = mode === 'create';
  const isDeleteMode = mode === 'delete';

  const config = {
    create: {
      heading: 'Dodaj nowe zadanie',
      buttonText: 'Dodaj',
      buttonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white'
    },
    edit: {
      heading: 'Edytuj zadanie',
      buttonText: 'Zapisz',
      buttonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white'
    },
    delete: {
      heading: 'Usuń zadanie',
      buttonText: 'Potwierdź usunięcie',
      buttonClass: 'bg-rose-600 hover:bg-rose-700 text-white'
    }
  }[mode];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isDeleteMode && (!title.trim() || !category.trim() || !status.trim())) {
      setError('Uzupełnij wszystkie pola przed zapisaniem.');
      return;
    }

    onConfirm({
      id: task?.id,
      title: title.trim(),
      category: category.trim(),
      status
    });

    if (isCreateMode) {
      setTitle('');
      setCategory('');
      setStatus('Nowe');
      setError('');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <h2 className="text-base font-semibold text-slate-900">{config.heading}</h2>
        {!isCreateMode && (
          <button
            type="button"
            onClick={onCancelEditOrDelete}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none cursor-pointer"
          >
            &times;
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {isDeleteMode && (
          <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-100">
            Czy na pewno chcesz usunąć to zadanie?
          </p>
        )}

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-100">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Nazwa zadania
          </label>
          <input
            type="text"
            value={title}
            disabled={isDeleteMode}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="Wpisz nazwę..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Kategoria
          </label>
          <input
            type="text"
            value={category}
            disabled={isDeleteMode}
            onChange={(e) => {
              setCategory(e.target.value);
              if (error) setError('');
            }}
            placeholder="Wpisz kategorię..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <select
            value={status}
            disabled={isDeleteMode}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-500"
          >
            <option value="Nowe">Nowe</option>
            <option value="W trakcie">W trakcie</option>
            <option value="Zakończone">Zakończone</option>
          </select>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row lg:flex-col xl:flex-row justify-end gap-2">
          {!isCreateMode && (
            <button
              type="button"
              onClick={onCancelEditOrDelete}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Anuluj
            </button>
          )}
          <button
            type="submit"
            className={`w-full xl:w-auto px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${config.buttonClass}`}
          >
            {config.buttonText}
          </button>
        </div>
      </form>
    </div>
  );
}
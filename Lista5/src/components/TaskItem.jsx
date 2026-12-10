export default function TaskItem({ task, onEdit, onDelete }) {
  const statusStyles = {
    'Nowe': 'bg-blue-100 text-blue-800',
    'W trakcie': 'bg-amber-100 text-amber-800',
    'Zakończone': 'bg-emerald-100 text-emerald-800'
  };

  return (
    <tr className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
      <td className="py-3.5 px-4 font-medium text-slate-900">{task.title}</td>
      <td className="py-3.5 px-4 text-slate-600">{task.category}</td>
      <td className="py-3.5 px-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            statusStyles[task.status] || 'bg-slate-100 text-slate-800'
          }`}
        >
          {task.status}
        </span>
      </td>
      <td className="py-3.5 px-4 text-right space-x-2">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
        >
          Edytuj
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="px-3 py-1.5 text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors cursor-pointer"
        >
          Usuń
        </button>
      </td>
    </tr>
  );
}
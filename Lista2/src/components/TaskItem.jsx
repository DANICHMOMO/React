import React, { useState } from 'react';

export default function TaskItem({ task, toggleTask, deleteTask, editTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const handleSave = () => {
    if (editTitle.trim() === '') return;
    editTask(task.id, editTitle);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setIsEditing(false);
  };

  return (
    <li className={`flex flex-col gap-2 p-3 rounded-md mb-2 shadow-sm border transition-colors ${task.completed ? 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
      {isEditing ? (
        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="p-1 border border-blue-500 dark:border-blue-400 dark:bg-gray-800 dark:text-white rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
            autoFocus
          />
          <div className="flex gap-2">
            <button onClick={handleSave} className="flex-1 px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors">Save</button>
            <button onClick={handleCancel} className="flex-1 px-2 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600 transition-colors">Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              className="mt-1 w-4 h-4 text-blue-600 dark:text-blue-500 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-500 rounded focus:ring-blue-500 dark:focus:ring-offset-gray-800 cursor-pointer flex-shrink-0"
            />
            <span className={`flex-1 break-words text-sm transition-colors ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
              {task.title}
            </span>
          </label>
          <div className="flex gap-2 mt-1">
            <button onClick={() => setIsEditing(true)} className="flex-1 px-2 py-1 bg-yellow-400 dark:bg-yellow-500 text-yellow-900 dark:text-yellow-950 rounded text-xs font-semibold hover:bg-yellow-500 dark:hover:bg-yellow-400 transition-colors">Edit</button>
            <button onClick={() => deleteTask(task.id)} className="flex-1 px-2 py-1 bg-red-500 dark:bg-red-600 text-white rounded text-xs font-semibold hover:bg-red-600 dark:hover:bg-red-500 transition-colors">Delete</button>
          </div>
        </>
      )}
    </li>
  );
}
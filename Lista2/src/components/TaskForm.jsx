import React, { useState } from 'react';

export default function TaskForm({ date, addTask }) {
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim() === '') return;
    addTask(title, date);
    setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex mt-2 mb-4">
      <input
        type="text"
        placeholder="Add task..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1 p-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-colors"
      />
      <button type="submit" className="px-3 bg-blue-600 dark:bg-blue-500 text-white rounded-r-md hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-bold text-lg leading-none flex items-center justify-center">
        +
      </button>
    </form>
  );
}
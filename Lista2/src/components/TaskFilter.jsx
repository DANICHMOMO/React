import React from 'react';

export default function TaskFilter({ currentFilter, setFilter }) {
  const filters = ['All', 'Active', 'Completed'];

  return (
    <div className="flex gap-2 justify-center mb-8">
      {filters.map(filter => (
        <button
          key={filter}
          onClick={() => setFilter(filter)}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            currentFilter === filter
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 border border-blue-600 dark:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-600'
          }`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
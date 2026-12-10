import React from 'react';

export default function TaskStats({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const remaining = total - completed;

  return (
    <div className="flex justify-between bg-gray-100 dark:bg-gray-700 p-4 rounded-lg font-bold text-gray-700 dark:text-gray-200 shadow-sm mb-4 transition-colors">
      <span>Total: {total}</span>
      <span>Active: {remaining}</span>
      <span>Completed: {completed}</span>
    </div>
  );
}
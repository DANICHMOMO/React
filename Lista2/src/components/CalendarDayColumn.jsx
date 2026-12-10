import React from 'react';
import TaskForm from './TaskForm';
import TaskList from './TaskList';

export default function CalendarDayColumn({ dateObj, tasks, addTask, toggleTask, deleteTask, editTask, currentFilter }) {
  const dayTasks = tasks.filter(task => {
    const taskDate = new Date(task.date);
    return taskDate.getDate() === dateObj.getDate() &&
    taskDate.getMonth() === dateObj.getMonth() &&
    taskDate.getFullYear() === dateObj.getFullYear();
  });

  const filteredTasks = dayTasks.filter(task => {
    if (currentFilter === 'Active') return !task.completed;
    if (currentFilter === 'Completed') return task.completed;
    return true;
  });

  const isToday = new Date().toDateString() === dateObj.toDateString();
  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNumber = dateObj.getDate();

  return (
    <div className={`flex flex-col bg-gray-50 dark:bg-gray-800 rounded-xl p-4 shadow-sm border-t-4 transition-colors ${isToday ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
      <div className="flex justify-between items-center mb-3">
        <div>
          <span className={`block text-xs font-bold uppercase ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>{dayName}</span>
          <span className={`text-2xl font-black ${isToday ? 'text-blue-700 dark:text-blue-300' : 'text-gray-800 dark:text-gray-100'}`}>{dayNumber}</span>
        </div>
        {isToday && <span className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-800 dark:text-blue-200 text-[10px] uppercase font-bold rounded-full">Today</span>}
      </div>
      
      <TaskForm date={dateObj.toISOString()} addTask={addTask} />
      
      <TaskList 
        tasks={filteredTasks} 
        toggleTask={toggleTask} 
        deleteTask={deleteTask} 
        editTask={editTask} 
      />
    </div>
  );
}
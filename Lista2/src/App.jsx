import React, { useState, useMemo, useEffect } from 'react';
import CalendarDayColumn from './components/CalendarDayColumn';
import TaskFilter from './components/TaskFilter';
import TaskStats from './components/TaskStats';

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('calendarTasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  const [weekOffset, setWeekOffset] = useState(0);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    localStorage.setItem('calendarTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addTask = (title, date) => {
    setTasks([...tasks, { id: Date.now(), title, completed: false, date }]);
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const editTask = (id, newTitle) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, title: newTitle } : t));
  };

  const currentWeekDates = useMemo(() => {
    const days = [];
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + (weekOffset * 7));
    const dayOfWeek = baseDate.getDay() === 0 ? 6 : baseDate.getDay() - 1; 
    const startOfWeek = new Date(baseDate);
    startOfWeek.setDate(baseDate.getDate() - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const current = new Date(startOfWeek);
      current.setDate(startOfWeek.getDate() + i);
      days.push(current);
    }
    return days;
  }, [weekOffset]);

  const monthYearHeader = currentWeekDates[0].toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-200 dark:bg-gray-900 p-4 md:p-8 font-sans transition-colors duration-200">
      <div className="max-w-[1600px] mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8 transition-colors duration-200">
        
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <button 
            onClick={() => setWeekOffset(prev => prev - 1)} 
            className="px-4 py-2 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg transition-colors border border-gray-300 dark:border-gray-600 shadow-sm"
          >
            &larr; Prev Week
          </button>
          
          <div className="text-center flex flex-col items-center">
            <h1 className="m-0 text-3xl font-black text-gray-800 dark:text-white tracking-tight transition-colors">{monthYearHeader}</h1>
            <div className="flex gap-4 items-center mt-2">
              {weekOffset !== 0 && (
                <button 
                  onClick={() => setWeekOffset(0)} 
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline cursor-pointer"
                >
                  Back to Today
                </button>
              )}
              <button 
                onClick={toggleTheme}
                className="text-sm px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          </div>

          <button 
            onClick={() => setWeekOffset(prev => prev + 1)} 
            className="px-4 py-2 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg transition-colors border border-gray-300 dark:border-gray-600 shadow-sm"
          >
            Next Week &rarr;
          </button>
        </header>

        <div className="max-w-3xl mx-auto">
          <TaskStats tasks={tasks} />
          <TaskFilter currentFilter={filter} setFilter={setFilter} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4 items-start">
          {currentWeekDates.map((dateObj, index) => (
            <CalendarDayColumn
              key={index}
              dateObj={dateObj}
              tasks={tasks}
              addTask={addTask}
              toggleTask={toggleTask}
              deleteTask={deleteTask}
              editTask={editTask}
              currentFilter={filter}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
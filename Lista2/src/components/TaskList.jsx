import React from 'react';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, toggleTask, deleteTask, editTask }) {
  if (tasks.length === 0) {
    return <p className="text-center text-gray-400 dark:text-gray-500 text-sm italic mt-2">No tasks in this view.</p>;
  }

  return (
    <ul className="list-none p-0 m-0 flex-1">
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          toggleTask={toggleTask}
          deleteTask={deleteTask}
          editTask={editTask}
        />
      ))}
    </ul>
  );
}
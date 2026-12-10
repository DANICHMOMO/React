import { NavLink, Outlet } from 'react-router-dom';

export function UsersLayout() {
  const tabStyle = ({ isActive }) =>
    `px-4 py-2 border-b-2 text-sm font-medium transition-colors ${
      isActive
        ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
    }`;

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 dark:border-gray-800">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          <NavLink to="/users" end className={tabStyle}>Users List</NavLink>
          <NavLink to="/users/stats" className={tabStyle}>Statistics</NavLink>
        </nav>
      </div>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
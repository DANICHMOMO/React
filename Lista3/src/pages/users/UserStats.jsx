import { MOCK_USERS } from '../../data/mockUsers';

export function UserStats() {
  const totalUsers = MOCK_USERS.length;
  const activeUsers = MOCK_USERS.filter((u) => u.status === 'Active').length;
  const inactiveUsers = totalUsers - activeUsers;

  const departmentCounts = MOCK_USERS.reduce((acc, user) => {
    acc[user.department] = (acc[user.department] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Users</p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{totalUsers}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Active Accounts</p>
          <p className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">{activeUsers}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Inactive Accounts</p>
          <p className="mt-2 text-3xl font-bold text-gray-500 dark:text-gray-400">{inactiveUsers}</p>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <h3 className="text-md font-semibold text-gray-900 dark:text-white">Department Distribution</h3>
        <div className="mt-4 space-y-3">
          {Object.entries(departmentCounts).map(([department, count]) => {
            const percentage = Math.round((count / totalUsers) * 100);
            return (
              <div key={department} className="space-y-1">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-gray-700 dark:text-gray-300">{department}</span>
                  <span className="text-gray-500 dark:text-gray-400">{count} ({percentage}%)</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
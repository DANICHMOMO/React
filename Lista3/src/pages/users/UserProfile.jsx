import { useParams, Link } from 'react-router-dom';
import { MOCK_USERS } from '../../data/mockUsers';

export function UserProfile() {
  const { id } = useParams();
  const user = MOCK_USERS.find((u) => u.id === id);

  if (!user) {
    return (
      <div className="space-y-4 rounded-lg border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/20">
        <h2 className="text-lg font-bold text-red-700 dark:text-red-400">User Not Found</h2>
        <p className="text-sm text-red-600 dark:text-red-300">
          The requested user with ID <code className="font-mono">{id}</code> does not exist.
        </p>
        <Link
          to="/users"
          className="inline-block rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
        >
          Back to Users List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/users"
        className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
      >
        &larr; Back to Users List
      </Link>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <div className="p-6 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center space-x-5">
            <img
              src={user.avatar}
              alt={user.name}
              className="h-20 w-20 rounded-full border border-gray-200 bg-gray-100"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{user.role}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-4 sm:mt-0">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                user.status === 'Active'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {user.status}
            </span>
          </div>
        </div>
        <div className="border-t border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900/50">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Department</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{user.department}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Joined Date</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{user.joinedDate}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">Biography</dt>
              <dd className="mt-1 text-sm text-gray-700 dark:text-gray-300">{user.bio}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
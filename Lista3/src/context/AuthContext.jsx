import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedSession = localStorage.getItem('app_session');
    return savedSession ? JSON.parse(savedSession) : null;
  });

  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem('app_users');
    return savedUsers ? JSON.parse(savedUsers) : [];
  });

  useEffect(() => {
    localStorage.setItem('app_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('app_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('app_session');
    }
  }, [currentUser]);

  const register = (name, email, password) => {
    if (users.some((u) => u.email === email)) {
      throw new Error('A user with this email already exists.');
    }
    const newUser = { id: crypto.randomUUID(), name, email, password };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email });
  };

  const login = (email, password) => {
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    setCurrentUser({ id: user.id, name: user.name, email: user.email });
  };

  const logout = () => setCurrentUser(null);

  const isAuthenticated = !!currentUser;

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
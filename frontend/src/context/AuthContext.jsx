'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

import { useRouter, usePathname } from 'next/navigation';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  // Restore authenticated user after refresh.
  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('user');

      if (rawUser) {
        setUser(JSON.parse(rawUser));
      }
    } catch (error) {
      console.error('User restoration error:', error);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  }, []);

  // Force temporary-password users to change password.
  useEffect(() => {
    if (loading) return;

    if (
      user?.mustChangePassword &&
      pathname !== '/change-password'
    ) {
      router.replace('/change-password');
    }
  }, [user, loading, pathname, router]);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));

    setUser(userData);

    if (
      userData.role !== 'Admin' &&
      userData.mustChangePassword
    ) {
      router.replace('/change-password');
      return;
    }

    if (userData.role === 'Admin') {
      router.push('/admin');
    } else if (userData.role === 'HR') {
      router.push('/hr');
    } else {
      router.push('/employee');
    }
  };

  // Update user data in context and localStorage.
  const updateUser = (updatedData) => {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      const updatedUser = {
        ...previousUser,
        ...updatedData
      };

      localStorage.setItem(
        'user',
        JSON.stringify(updatedUser)
      );

      return updatedUser;
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    router.replace('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

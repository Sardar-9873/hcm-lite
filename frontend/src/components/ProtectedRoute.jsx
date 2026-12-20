'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

const dashboardRoutes = {
  Admin: '/admin',
  HR: '/hr',
  Employee: '/employee'
};

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // User is not logged in
    if (!user) {
      router.replace('/login');
      return;
    }

    // Force password change for non-admin users
    if (user.role !== 'Admin' && user.mustChangePassword) {
      router.replace('/change-password');
      return;
    }

    // Invalid role access
    if (!allowedRoles.includes(user.role)) {
      const dashboard = dashboardRoutes[user.role];

      router.replace(dashboard || '/login');
    }
  }, [user, loading, allowedRoles, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Verifying access...</p>
      </div>
    );
  }

  if (
    (user.role !== 'Admin' && user.mustChangePassword) ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Redirecting...</p>
      </div>
    );
  }

  return children;
}

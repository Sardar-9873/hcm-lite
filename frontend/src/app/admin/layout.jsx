import ProtectedRoute from '../../components/ProtectedRoute.jsx';

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      {children}
    </ProtectedRoute>
  );
}

import ProtectedRoute from '../../components/ProtectedRoute.jsx';

export default function HRLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['HR']}>
      {children}
    </ProtectedRoute>
  );
}
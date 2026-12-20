import ProtectedRoute from '../../components/ProtectedRoute.jsx';

export default function EmployeeLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['Employee']}>
      {children}
    </ProtectedRoute>
  );
}

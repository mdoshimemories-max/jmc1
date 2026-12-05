import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth, type UserRole } from '@/lib/auth';
import LoadingSpinner from '@/components/LoadingSpinner';

interface RequireRoleProps {
  roles: UserRole[];
  children: ReactNode;
}

/**
 * Route guard: renders children only when the viewer is signed in and holds
 * one of the allowed roles. Signed-out visitors are sent to the account page;
 * signed-in users without a matching role see a plain "not authorized" card.
 */
export default function RequireRole({ roles, children }: RequireRoleProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner fullPage />;

  if (!user) return <Navigate to="/account" state={{ from: location.pathname }} replace />;

  if (!profile || !roles.includes(profile.role)) {
    return (
      <div className="container-page py-16 max-w-md text-center">
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-2">Not authorized</h1>
        <p className="text-sm text-charcoal/60">
          Your account does not have access to this area. If you believe this is a mistake,
          contact your account manager.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

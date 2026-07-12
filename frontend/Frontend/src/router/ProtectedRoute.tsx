import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children:      React.ReactNode;
  isAllowed:     boolean;
  redirectPath?: string;
}

/**
 * Wrap any route that requires a condition to be met.
 * 
 * Usage:
 *   <ProtectedRoute isAllowed={!!user} redirectPath="/login">
 *     <DashboardPage />
 *   </ProtectedRoute>
 */
export function ProtectedRoute({
  children,
  isAllowed,
  redirectPath = '/',
}: ProtectedRouteProps) {
  const location = useLocation();

  if (!isAllowed) {
    return (
      <Navigate
        to={redirectPath}
        replace
        state={{ from: location }}
      />
    );
  }

  return <>{children}</>;
}
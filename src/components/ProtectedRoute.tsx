import { Navigate } from "react-router-dom";
import { ReactNode } from "react";
import { AppRole, useAuth, roleHomePath } from "@/hooks/useAuth";

interface Props {
  children: ReactNode;
  allowedRoles?: AppRole[];
}

export const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-muted-foreground">Cargando…</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to={roleHomePath(role)} replace />;
  }

  return <>{children}</>;
};

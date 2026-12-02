import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const RequireAuth = () => {
    const { token, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) return <div>Загрузка...</div>;

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
};

export const RequireRole = ({ roles }: { roles: string[] }) => {
    const { role, isLoading } = useAuth();

    if (isLoading) return <div>Загрузка...</div>;

    if (!role || !roles.includes(role)) {
        return <div style={{ padding: 20 }}>Нет доступа (HTTP 403 Forbidden)</div>;
    }

    return <Outlet />;
};

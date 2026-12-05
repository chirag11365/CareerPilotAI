import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export function ProtectedRoute() { return useAuthStore((s) => s.token) ? <Outlet /> : <Navigate to="/login" replace />; }

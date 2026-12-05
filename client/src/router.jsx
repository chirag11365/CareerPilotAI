import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { AppShell } from './components/AppShell.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { InternshipExplorerPage } from './pages/InternshipExplorerPage.jsx';
import { InternshipDetailsPage } from './pages/InternshipDetailsPage.jsx';
import { ApplicationTrackerPage } from './pages/ApplicationTrackerPage.jsx';
import { AnalyticsPage } from './pages/AnalyticsPage.jsx';

export const router = createBrowserRouter([
  { path: '/login', element: <AuthPage mode="login" /> },
  { path: '/register', element: <AuthPage mode="register" /> },
  { element: <ProtectedRoute />, children: [{ element: <AppShell />, children: [
    { path: '/', element: <DashboardPage /> },
    { path: '/profile', element: <ProfilePage /> },
    { path: '/internships', element: <InternshipExplorerPage /> },
    { path: '/internships/:id', element: <InternshipDetailsPage /> },
    { path: '/tracker', element: <ApplicationTrackerPage /> },
    { path: '/analytics', element: <AnalyticsPage /> },
  ] }] },
  { path: '*', element: <AuthPage mode="login" /> },
]);

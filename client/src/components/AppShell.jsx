import { useEffect, useRef, useState } from 'react';
import { Bell, BriefcaseBusiness, ChartNoAxesCombined, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '../api/queries.js';
import { useAuthStore } from '../store/authStore.js';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/internships', label: 'Internships', icon: BriefcaseBusiness },
  { to: '/tracker', label: 'Tracker', icon: BriefcaseBusiness },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
];
export function AppShell() {
  const user = useAuthStore((s) => s.user); const logout = useAuthStore((s) => s.logout);
  const [open, setOpen] = useState(false); const cache = useQueryClient();
  const popoverRef = useRef(null);
  const query = useQuery({ queryKey: ['notifications'], queryFn: notificationApi.list });
  const mark = useMutation({ mutationFn: notificationApi.markRead, onSuccess: () => cache.invalidateQueries({ queryKey: ['notifications'] }) });
  const notifications = query.data?.notifications || [];
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => { if (!popoverRef.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-mark">C</span><span>CareerPilot<span className="brand-ai"> AI</span></span></div><nav>{links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} end={end} to={to}><Icon size={18}/>{label}</NavLink>)}</nav></aside>
    <div className="app-main"><header className="app-header"><div className="mobile-brand">CareerPilot AI</div><div className="header-spacer"/><span className="user-label">{user?.name || 'CareerPilot user'}</span><div className="notification-wrap" ref={popoverRef}><button aria-label="Notifications" className="bell-button" onClick={() => setOpen((value) => !value)}><Bell size={19}/>{notifications.some((item) => !item.read) && <i/>}</button>{open && <div className="notification-popover"><h3>Notifications</h3>{notifications.length ? notifications.slice(0, 8).map((item) => <button className={`notification-item ${item.read ? '' : 'unread'}`} key={item._id} onClick={() => !item.read && mark.mutate(item._id)}><strong>{item.title}</strong><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleDateString()}</small></button>) : <p className="muted">No notifications yet.</p>}</div>}</div><button className="header-logout" onClick={logout} aria-label="Log out"><LogOut size={17}/></button></header><Outlet/></div>
  </div>;
}

import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import api from './api';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import PlantsPage from './pages/PlantsPage';
import PlantDetail from './pages/PlantDetail';
import RemindersPage from './pages/RemindersPage';
import NotificationsPage from './pages/NotificationsPage';
import Layout from './components/Layout';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('plant-token')));
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const expired = () => { setUser(null); setNotifications([]); setUnreadCount(0); };
    window.addEventListener('plant-session-expired', expired);
    if (!localStorage.getItem('plant-token')) return () => window.removeEventListener('plant-session-expired', expired);
    api.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => localStorage.removeItem('plant-token')).finally(() => setChecking(false));
    return () => window.removeEventListener('plant-session-expired', expired);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let mounted = true;
    const refresh = async () => {
      try {
        const { data } = await api.get('/notifications');
        if (!mounted) return;
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        if (window.Notification?.permission === 'granted') {
          const seen = new Set(JSON.parse(localStorage.getItem('plant-browser-notified') || '[]'));
          const fresh = data.notifications.filter((item) => !item.readAt && item.notificationPreference !== 'in-app' && !seen.has(item._id));
          fresh.forEach((item) => new window.Notification(item.title, { body: item.message, icon: '/leaf.svg' }));
          if (fresh.length) localStorage.setItem('plant-browser-notified', JSON.stringify([...seen, ...fresh.map((item) => item._id)].slice(-100)));
        }
      } catch {}
    };
    refresh();
    const timer = window.setInterval(refresh, 45000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [user]);

  const signIn = ({ token, user: signedInUser }) => {
    localStorage.setItem('plant-token', token);
    setUser(signedInUser);
  };
  const signOut = () => {
    localStorage.removeItem('plant-token');
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  if (checking) return <div className="app-loading"><span className="loading-mark">v</span><p>Opening your greenhouse...</p></div>;
  if (!user) return <AuthPage onSignIn={signIn} />;

  return (
    <Layout user={user} onSignOut={signOut} notifications={notifications} unreadCount={unreadCount} onNotificationsChange={(items, count) => { setNotifications(items); setUnreadCount(count); }}>
      <Routes>
        <Route path="/" element={<Dashboard user={user} />} />
        <Route path="/plants" element={<PlantsPage />} />
        <Route path="/plants/:id" element={<PlantDetail />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route path="/notifications" element={<NotificationsPage onChange={(items, count) => { setNotifications(items); setUnreadCount(count); }} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

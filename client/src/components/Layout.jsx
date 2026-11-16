import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, ChevronDown, Flower2, Leaf, LayoutDashboard, LogOut, Menu, Plus, Search, Settings2, Sprout, X } from 'lucide-react';
import api from '../api';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/plants', label: 'My plants', icon: Flower2 },
  { to: '/reminders', label: 'Care calendar', icon: CalendarDays },
];
const titles = { '/': ['A living overview', 'Here’s what’s happening in your garden today.'], '/plants': ['Your plants', 'Every green thing, growing in one place.'], '/reminders': ['Care calendar', 'A little consistency goes a long way.'], '/notifications': ['Notifications', 'The latest notes from your garden.'] };

export default function Layout({ user, onSignOut, notifications, unreadCount, onNotificationsChange, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [title, subtitle] = location.pathname.startsWith('/plants/') ? ['Plant details', 'A closer look at how this plant is doing.'] : titles[location.pathname] || titles['/'];
  const todayLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
  const unread = notifications.filter((item) => !item.readAt).slice(0, 4);

  const markRead = async (item) => {
    if (item.readAt) return;
    await api.patch(`/notifications/${item._id}/read`);
    const updated = notifications.map((notification) => notification._id === item._id ? { ...notification, readAt: new Date().toISOString() } : notification);
    onNotificationsChange(updated, Math.max(unreadCount - 1, 0));
  };
  const markAll = async () => {
    await api.patch('/notifications/read-all');
    onNotificationsChange(notifications.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })), 0);
  };

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <NavLink to="/" className="sidebar-brand" onClick={() => setMobileOpen(false)}><span className="brand-mark"><Leaf size={19} /></span><span>verdant</span></NavLink>
        <div className="sidebar-caption">GROWING SPACE</div>
        <nav className="main-nav">
          {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Care calendar' && unreadCount > 0 && <span className="nav-count">{unreadCount}</span>}</NavLink>)}
          <NavLink to="/notifications" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Bell size={18} strokeWidth={1.8} /><span>Notifications</span>{unreadCount > 0 && <span className="nav-count">{unreadCount}</span>}</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sprout size={19} /><p><strong>Small rituals add up.</strong><span>Every bit of care makes a difference.</span></p></div>
          <button className="profile-row" onClick={() => setProfileOpen(!profileOpen)}><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="profile-name"><strong>{user.name}</strong><small>Personal garden</small></span><ChevronDown size={16} /></button>
          {profileOpen && <div className="profile-menu"><button onClick={() => { onSignOut(); navigate('/'); }}><LogOut size={16} />Sign out</button></div>}
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="breadcrumb"><span>Garden</span><span className="breadcrumb-slash">/</span><strong>{title}</strong></div>
          <div className="topbar-actions"><div className="date-stamp"><span className="date-dot" />{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</div>
            <div className="notice-wrap"><button className={`icon-button notice-button ${noticeOpen ? 'selected' : ''}`} aria-label="Open notifications" onClick={() => { setNoticeOpen(!noticeOpen); setProfileOpen(false); }}><Bell size={19} />{unreadCount > 0 && <span className="bell-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}</button>
              {noticeOpen && <div className="notification-popover"><div className="popover-heading"><div><strong>Garden notes</strong><small>{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</small></div>{unreadCount > 0 && <button className="text-button" onClick={markAll}>Mark all read</button>}</div>{unread.length ? unread.map((item) => <button className="popover-note" key={item._id} onClick={async () => { await markRead(item); navigate('/notifications'); setNoticeOpen(false); }}><span className="note-icon"><Sprout size={16} /></span><span><strong>{item.title}</strong><small>{item.message}</small></span><i /></button>) : <div className="popover-empty"><Leaf size={21} /><span>No new notes from your garden.</span></div>}<button className="popover-footer" onClick={() => { navigate('/notifications'); setNoticeOpen(false); }}>View notification history <span>→</span></button></div>}
            </div>
            <div className="top-profile-wrap"><button className="topbar-avatar" aria-label={`${user.name}'s profile`} onClick={() => { setProfileOpen(!profileOpen); setNoticeOpen(false); }}>{user.name.slice(0, 1).toUpperCase()}</button>{profileOpen && <div className="top-profile-menu"><strong>{user.name}</strong><small>Personal garden</small><button onClick={() => { onSignOut(); navigate('/'); }}>Sign out <LogOut size={14} /></button></div>}</div>
          </div>
        </header>
        <div className="page-content"><div className="page-heading"><div><span className="eyebrow">{location.pathname === '/' ? todayLabel : 'YOUR GREENHOUSE'}</span><h1>{title}</h1><p>{subtitle}</p></div>{location.pathname !== '/notifications' && <button className="button button-primary header-action" onClick={() => navigate(location.pathname === '/reminders' ? '/reminders?new=1' : '/plants?new=1')}><Plus size={17} />{location.pathname === '/reminders' ? 'Add reminder' : 'Add a plant'}</button>}</div>{children}</div>
      </main>
    </div>
  );
}

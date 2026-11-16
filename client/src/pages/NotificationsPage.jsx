import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Clock3, Leaf, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDate, formatTime, getError } from '../utils';

export default function NotificationsPage({ onChange }) {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const { data } = await api.get('/notifications'); setItems(data.notifications); setUnreadCount(data.unreadCount); onChange(data.notifications, data.unreadCount); }
    catch (error) { toast.error(getError(error)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const mark = async (item) => { try { await api.patch(`/notifications/${item._id}/read`); const next = items.map((entry) => entry._id === item._id ? { ...entry, readAt: new Date().toISOString() } : entry); setItems(next); setUnreadCount(Math.max(0, unreadCount - (item.readAt ? 0 : 1))); onChange(next, Math.max(0, unreadCount - (item.readAt ? 0 : 1))); } catch (error) { toast.error(getError(error)); } };
  const markAll = async () => { try { await api.patch('/notifications/read-all'); const next = items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })); setItems(next); setUnreadCount(0); onChange(next, 0); toast.success('Everything is up to date.'); } catch (error) { toast.error(getError(error)); } };
  const remove = async (id) => { try { await api.delete(`/notifications/${id}`); const next = items.filter((item) => item._id !== id); const count = next.filter((item) => !item.readAt).length; setItems(next); setUnreadCount(count); onChange(next, count); } catch (error) { toast.error(getError(error)); } };
  const enableBrowser = async () => {
    if (!window.Notification) return toast.error('Browser notifications are not supported here.');
    const permission = await window.Notification.requestPermission();
    if (permission === 'granted') toast.success('Browser notifications are on.');
    else toast('You can turn them on from your browser settings.');
  };
  if (loading) return <div className="page-skeleton"><span /><span /></div>;
  return <div className="notifications-page"><div className="notification-tools"><div className="notification-preference"><span className="preference-icon"><Bell size={18} /></span><div><strong>Browser notifications</strong><small>{window.Notification?.permission === 'granted' ? 'Enabled on this device' : 'Get a gentle nudge while Verdant is open'}</small></div><button className="button button-outline" onClick={enableBrowser}>{window.Notification?.permission === 'granted' ? 'Enabled' : 'Enable'}</button></div>{unreadCount > 0 && <button className="text-button mark-all-button" onClick={markAll}><CheckCheck size={15} />Mark all as read</button>}</div>
    {items.length ? <div className="notification-history"><div className="history-date-label">RECENT NOTES</div>{items.map((item) => <article key={item._id} className={`notification-item ${!item.readAt ? 'notification-unread' : ''}`}><span className="notification-item-icon"><Leaf size={17} /></span><div className="notification-item-copy"><div className="notification-item-title"><strong>{item.title}</strong>{!item.readAt && <span className="unread-label">NEW</span>}</div><p>{item.message}</p><small><Clock3 size={13} />{formatDate(item.createdAt, { month: 'short', day: 'numeric' })} at {formatTime(item.createdAt)}</small></div><div className="notification-item-actions">{!item.readAt && <button className="icon-button" title="Mark as read" onClick={() => mark(item)}><Check size={16} /></button>}<button className="icon-button delete-icon" title="Delete notification" onClick={() => remove(item._id)}><Trash2 size={16} /></button></div></article>)}</div> : <div className="reminders-empty notifications-empty"><span><Bell size={25} /></span><h2>All quiet in the garden.</h2><p>When a reminder is due, it will leave a note here.</p></div>}</div>;
}

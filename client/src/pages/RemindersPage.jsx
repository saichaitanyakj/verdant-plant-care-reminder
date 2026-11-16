import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, CalendarDays, Check, ChevronDown, Clock3, Droplets, Leaf, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDate, formatTime, getError, localDateTime, plantPhoto } from '../utils';

const activities = ['Watering', 'Fertilizing', 'Pruning', 'Repotting', 'Cleaning Leaves', 'Soil Checking', 'Pest Inspection', 'Sunlight Checking', 'Custom Activity'];
const repeats = [['no-repeat', 'Does not repeat'], ['daily', 'Daily'], ['every-2-days', 'Every 2 days'], ['weekly', 'Weekly'], ['every-2-weeks', 'Every 2 weeks'], ['monthly', 'Monthly'], ['custom', 'Custom interval']];
const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const blankForm = (plant = '') => ({ plant, activity: 'Watering', title: '', description: '', date: today(), time: '09:00', repeatFrequency: 'no-repeat', customIntervalDays: 3, notificationPreference: 'both', notes: '' });

export default function RemindersPage() {
  const [plants, setPlants] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [activity, setActivity] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm());
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const load = async () => {
    try {
      const [plantResponse, reminderResponse] = await Promise.all([
        api.get('/plants', { params: { sort: 'name' } }),
        api.get('/reminders', { params: { search, from: dateFrom || undefined, to: dateTo || undefined, activity: activity === 'all' ? undefined : activity, status: ['upcoming', 'overdue', 'completed', 'cancelled'].includes(filter) ? filter : undefined } }),
      ]);
      setPlants(plantResponse.data.plants);
      setReminders(reminderResponse.data.reminders);
    } catch (error) { toast.error(getError(error)); }
  };
  useEffect(() => { load(); }, [search, activity, filter, dateFrom, dateTo]);
  useEffect(() => {
    const status = params.get('status');
    if (status && ['upcoming', 'overdue', 'completed', 'cancelled'].includes(status)) setFilter(status);
    if (params.has('new') && plants.length) openForm(null, params.get('plant') || '');
  }, [params, plants]);
  const counts = { all: reminders.length, upcoming: reminders.filter((item) => item.status === 'upcoming').length, overdue: reminders.filter((item) => item.status === 'overdue').length, completed: reminders.filter((item) => item.status === 'completed').length };
  const visible = reminders.filter((item) => filter !== 'today' || (item.status === 'upcoming' && new Date(item.scheduledAt).toDateString() === new Date().toDateString()));
  const openForm = (reminder = null, plantId = '') => {
    setEditing(reminder);
    if (reminder) {
      const local = localDateTime(reminder.scheduledAt);
      setForm({ plant: reminder.plant?._id || reminder.plant, activity: reminder.activity, title: reminder.title, description: reminder.description || '', date: local.slice(0, 10), time: local.slice(11, 16), repeatFrequency: reminder.repeatFrequency, customIntervalDays: reminder.customIntervalDays || 3, notificationPreference: reminder.notificationPreference || 'both', notes: reminder.notes || '' });
    } else setForm(blankForm(plantId));
    setModal(true);
    setParams({});
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    const payload = { ...form, scheduledAt: new Date(`${form.date}T${form.time}`).toISOString(), customIntervalDays: form.repeatFrequency === 'custom' ? Number(form.customIntervalDays) : undefined };
    try {
      if (editing) await api.put(`/reminders/${editing._id}`, payload); else await api.post('/reminders', payload);
      toast.success(editing ? 'Reminder updated.' : 'Care reminder added.');
      setModal(false); await load();
    } catch (error) { toast.error(getError(error)); }
    finally { setBusy(false); }
  };
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const complete = async (id) => { try { await api.post(`/reminders/${id}/complete`); toast.success('Care moment logged.'); await load(); } catch (error) { toast.error(getError(error)); } };
  const cancel = async (id) => { try { await api.post(`/reminders/${id}/cancel`); toast.success('Reminder cancelled.'); await load(); } catch (error) { toast.error(getError(error)); } };
  const remove = async (item) => { if (!window.confirm(`Delete “${item.title}”?`)) return; try { await api.delete(`/reminders/${item._id}`); toast.success('Reminder deleted.'); await load(); } catch (error) { toast.error(getError(error)); } };
  const statusLabel = (item) => item.status === 'overdue' ? 'Overdue' : item.status === 'completed' ? 'Completed' : item.status === 'cancelled' ? 'Cancelled' : new Date(item.scheduledAt).toDateString() === new Date().toDateString() ? 'Due today' : 'Upcoming';

  return (
    <div className="reminders-page">
      <div className="reminder-summary"><div><span className="summary-icon"><Bell size={18} /></span><span><strong>{counts.upcoming + counts.overdue}</strong><small>active reminders</small></span></div><i /><div><span className="summary-icon due-summary"><Clock3 size={18} /></span><span><strong>{counts.overdue}</strong><small>need a little attention</small></span></div><span className="summary-note">Your care, in good time <span>✳</span></span></div>
      <div className="reminder-controls"><div className="reminder-tabs">{[['all', 'All'], ['today', 'Today'], ['upcoming', 'Upcoming'], ['overdue', 'Overdue'], ['completed', 'Completed']].map(([key, label]) => <button key={key} className={filter === key ? 'selected' : ''} onClick={() => setFilter(key)}>{label}{key === 'overdue' && counts.overdue > 0 && <span className="tab-count">{counts.overdue}</span>}</button>)}</div><div className="reminder-filters"><label className="search-field reminder-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search plant name" aria-label="Search reminders by plant" /></label><label className="date-filter"><CalendarDays size={14} /><input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} aria-label="Filter reminders from date" /><span>to</span><input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} aria-label="Filter reminders through date" /></label><label className="select-wrap activity-filter"><select value={activity} onChange={(event) => setActivity(event.target.value)} aria-label="Filter by activity"><option value="all">All activities</option>{activities.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><button className="button button-primary toolbar-add" onClick={() => openForm()}><Plus size={16} />Add reminder</button></div></div>
      {visible.length ? <div className="reminder-list">{visible.map((item) => <article className={`reminder-row ${item.status === 'overdue' ? 'reminder-overdue' : ''} ${item.status === 'completed' ? 'reminder-completed' : ''}`} key={item._id}><div className="reminder-calendar"><strong>{formatDate(item.scheduledAt, { day: '2-digit' })}</strong><small>{formatDate(item.scheduledAt, { month: 'short' }).toUpperCase()}</small></div><img className="reminder-plant-image" src={plantPhoto(item.plant)} alt={item.plant?.name || 'Plant'} /><div className="reminder-row-content"><div className="reminder-title-row"><strong>{item.title}</strong><span className={`status-pill status-${item.status === 'upcoming' && statusLabel(item) === 'Due today' ? 'today' : item.status}`}>{statusLabel(item)}</span></div><div className="reminder-meta"><span>{item.plant?.name || 'Plant removed'}</span><i>·</i><span>{item.activity}</span><i>·</i><span><Clock3 size={13} />{formatTime(item.scheduledAt)}</span>{item.repeatFrequency !== 'no-repeat' && <><i>·</i><span className="repeat-tag">↻ {repeats.find(([value]) => value === item.repeatFrequency)?.[1] || item.repeatFrequency}</span></>}</div>{item.description && <p className="reminder-description">{item.description}</p>}</div><div className="reminder-actions">{['upcoming', 'overdue'].includes(item.status) && <button className="complete-button" onClick={() => complete(item._id)}><Check size={16} /><span>Done</span></button>}<div className="action-menu"><button className="icon-button" title="More actions"><MoreHorizontal size={19} /></button><div className="action-menu-pop"><button onClick={() => openForm(item)}><Pencil size={14} />Edit</button>{['upcoming', 'overdue'].includes(item.status) && <button onClick={() => cancel(item._id)}><X size={14} />Cancel reminder</button>}<button className="delete-action" onClick={() => remove(item)}><Trash2 size={14} />Delete</button></div></div></div></article>)}</div> : <div className="reminders-empty"><span><CalendarDays size={25} /></span><h2>{filter === 'completed' ? 'No care moments logged yet.' : 'Nothing on this list.'}</h2><p>{search || activity !== 'all' ? 'Try adjusting your filters.' : 'Make time for the next little ritual.'}</p>{!search && <button className="button button-primary" onClick={() => openForm()}><Plus size={16} />Create a reminder</button>}</div>}
      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}><section className="modal-panel reminder-modal" role="dialog" aria-modal="true" aria-labelledby="reminder-modal-title"><div className="modal-heading"><div><span className="eyebrow">A MOMENT OF CARE</span><h2 id="reminder-modal-title">{editing ? 'Edit reminder' : 'Schedule a reminder'}</h2></div><button className="icon-button" onClick={() => setModal(false)} aria-label="Close"><X size={20} /></button></div>{!plants.length ? <div className="empty-in-modal"><Leaf size={24} /><p>Add a plant before scheduling care.</p><button className="button button-primary" onClick={() => { setModal(false); navigate('/plants?new=1'); }}>Add a plant <Plus size={15} /></button></div> : <form onSubmit={save} className="modal-form"><div className="form-grid"><label>Plant<select name="plant" required value={form.plant} onChange={update}><option value="" disabled>Choose a plant</option>{plants.map((plant) => <option key={plant._id} value={plant._id}>{plant.name}</option>)}</select></label><label>Care activity<select name="activity" required value={form.activity} onChange={update}>{activities.map((item) => <option key={item}>{item}</option>)}</select></label><label className="full-field">Reminder title<input name="title" value={form.title} onChange={update} placeholder={`e.g. ${form.activity} day`} /></label><label>Reminder date<input name="date" type="date" required value={form.date} onChange={update} /></label><label>Time<input name="time" type="time" required value={form.time} onChange={update} /></label><label>Repeat<select name="repeatFrequency" value={form.repeatFrequency} onChange={update}>{repeats.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>{form.repeatFrequency === 'custom' && <label>Repeat every (days)<input name="customIntervalDays" type="number" min="1" max="365" required value={form.customIntervalDays} onChange={update} /></label>}<label>Notifications<select name="notificationPreference" value={form.notificationPreference} onChange={update}><option value="both">In-app and browser</option><option value="in-app">In-app only</option><option value="browser">Browser notification</option></select></label><label className="full-field">Description<textarea name="description" rows="2" value={form.description} onChange={update} placeholder="A little detail to remember..." /></label><label className="full-field">Additional notes<textarea name="notes" rows="2" value={form.notes} onChange={update} placeholder="Optional care notes" /></label></div><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Schedule reminder'}<Check size={16} /></button></div></form>}</section></div>}
    </div>
  );
}

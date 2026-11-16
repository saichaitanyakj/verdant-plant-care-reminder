import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, CircleCheck, Clock3, Droplets, Flower2, Leaf, MoreHorizontal, Sprout, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDate, formatTime, getError, plantPhoto } from '../utils';

const statItems = [
  { key: 'totalPlants', label: 'Total plants', icon: Flower2, tone: 'sage', hint: 'Growing together' },
  { key: 'wateringToday', label: 'Need watering', icon: Droplets, tone: 'blue', hint: 'On today’s list' },
  { key: 'upcomingReminders', label: 'Coming up', icon: Clock3, tone: 'amber', hint: 'After today' },
  { key: 'completedTasks', label: 'Care moments', icon: CircleCheck, tone: 'coral', hint: 'All-time completed' },
];

export default function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const response = await api.get('/dashboard'); setData(response.data); }
    catch (error) { toast.error(getError(error)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const complete = async (id) => {
    try { await api.post(`/reminders/${id}/complete`); toast.success('A lovely bit of care, done.'); await load(); }
    catch (error) { toast.error(getError(error)); }
  };

  if (loading) return <div className="page-skeleton"><span /><span /><span /></div>;
  const stats = data?.stats || {};
  const todayTasks = data?.todayTasks || [];
  const firstName = user.name.split(' ')[0];
  const ring = data?.charts?.completion || [{ name: 'Completed', value: 0 }, { name: 'To do', value: 100 }];

  return (
    <div className="dashboard-page">
      <section className="welcome-band">
        <div className="welcome-copy"><span className="welcome-kicker"><Sun size={15} /> A fresh day in the garden</span><h2>Make today a little greener,<br /><em>{firstName}.</em></h2><p>One thoughtful moment at a time is all it takes.</p></div>
        <div className="welcome-art"><img src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85" alt="Sunlit collection of houseplants" /><div className="art-label"><span><Sprout size={16} /></span><div><strong>Your growing season</strong><small>Room to flourish</small></div></div></div>
        <div className="welcome-ribbon"><span>GROW AT YOUR OWN PACE</span><i>✳</i></div>
      </section>

      <section className="stats-grid" aria-label="Garden statistics">
        {statItems.map(({ key, label, icon: Icon, tone, hint }) => <article className="stat-card" key={key}><div className={`stat-icon ${tone}`}><Icon size={18} strokeWidth={1.8} /></div><div className="stat-number">{stats[key] ?? 0}</div><div className="stat-label">{label}</div><div className="stat-foot"><span className="stat-spark">↗</span>{hint}</div><span className={`stat-orbit ${tone}`} /></article>)}
      </section>

      <div className="dashboard-main-grid">
        <section className="surface today-surface">
          <div className="section-heading"><div><span className="eyebrow">YOUR DAILY RHYTHM</span><h2>Today’s care</h2></div><Link to="/reminders" className="subtle-link">See calendar <ChevronRight size={15} /></Link></div>
          {todayTasks.length ? <div className="task-list">{todayTasks.map((task) => <article className="today-task" key={task._id}><img src={plantPhoto(task.plant)} alt={task.plant?.name || 'Plant'} /><div className="task-info"><span className="task-activity">{task.activity}</span><strong>{task.plant?.name || task.title}</strong><small><Clock3 size={13} /> {formatTime(task.scheduledAt)} <span className="task-separator">·</span> {task.status === 'overdue' ? 'Overdue' : 'Today'}</small></div><button className="complete-button" onClick={() => complete(task._id)} title="Mark as completed"><Check size={17} /><span>Done</span></button></article>)}</div> : <div className="empty-state compact"><span className="empty-illustration"><Leaf size={24} /></span><strong>A clear day for your plants.</strong><p>No care tasks scheduled today.</p><Link to="/reminders?new=1" className="text-button">Plan a care moment <ChevronRight size={14} /></Link></div>}
        </section>
        <section className="surface next-surface">
          <div className="section-heading"><div><span className="eyebrow">ON THE HORIZON</span><h2>Coming up</h2></div><MoreHorizontal size={19} className="muted-icon" /></div>
          {data?.upcoming?.length ? <div className="upcoming-list">{data.upcoming.slice(0, 5).map((task) => <Link className="upcoming-row" to="/reminders" key={task._id}><div className="upcoming-date"><strong>{formatDate(task.scheduledAt, { day: '2-digit' })}</strong><small>{formatDate(task.scheduledAt, { month: 'short' }).toUpperCase()}</small></div><span className="upcoming-line" /><div className="upcoming-info"><strong>{task.title}</strong><small>{task.plant?.name} <span>·</span> {task.activity}</small></div><ChevronRight size={15} /></Link>)}</div> : <div className="empty-state compact short-empty"><span className="empty-illustration"><Clock3 size={23} /></span><strong>Nothing on the horizon yet.</strong><p>Set a reminder for your next ritual.</p><Link to="/reminders?new=1" className="text-button">Create a reminder <ChevronRight size={14} /></Link></div>}
        </section>
      </div>

      <section className="charts-grid">
        <article className="surface chart-surface"><div className="section-heading"><div><span className="eyebrow">A LITTLE WATER GOES A LONG WAY</span><h2>Watering rhythm</h2></div><span className="chart-period">Last 7 days <ChevronRight size={13} /></span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data?.charts?.weeklyWatering || []} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}><defs><linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#74a98a" stopOpacity={0.28} /><stop offset="100%" stopColor="#74a98a" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e9ede5" strokeDasharray="3 5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} /><Tooltip contentStyle={{ border: '1px solid #e8ece3', borderRadius: 8, fontSize: 12 }} /><Area type="monotone" dataKey="count" name="Watering" stroke="#48805d" strokeWidth={2.5} fill="url(#waterFill)" activeDot={{ r: 5, fill: '#245c3a', stroke: '#fff', strokeWidth: 3 }} /></AreaChart></ResponsiveContainer></div><div className="chart-note"><span className="legend-dot green-dot" /> Completed watering sessions</div></article>
        <article className="surface chart-surface"><div className="section-heading"><div><span className="eyebrow">STEADY CARE, HAPPY PLANTS</span><h2>Care over time</h2></div><span className="chart-period">6 months <ChevronRight size={13} /></span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={data?.charts?.monthlyCare || []} margin={{ top: 14, right: 7, left: -24, bottom: 0 }}><CartesianGrid vertical={false} stroke="#e9ede5" strokeDasharray="3 5" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8a958c', fontSize: 11 }} /><Tooltip cursor={{ fill: '#f1f4ec' }} contentStyle={{ border: '1px solid #e8ece3', borderRadius: 8, fontSize: 12 }} /><Bar dataKey="count" name="Care moments" fill="#a7c957" radius={[4, 4, 0, 0]} maxBarSize={24} /></BarChart></ResponsiveContainer></div><div className="chart-note"><span className="legend-dot lime-dot" /> Logged care moments</div></article>
        <article className="surface completion-surface"><div className="section-heading"><div><span className="eyebrow">THE LAST 30 DAYS</span><h2>Care consistency</h2></div><button className="icon-button tiny-more" title="Completion details"><MoreHorizontal size={18} /></button></div><div className="completion-content"><div className="ring-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={ring} dataKey="value" innerRadius="72%" outerRadius="92%" startAngle={90} endAngle={-270} paddingAngle={1} stroke="none">{ring.map((entry, index) => <Cell key={entry.name} fill={index === 0 ? '#3f7752' : '#e9eee4'} />)}</Pie></PieChart></ResponsiveContainer><div className="ring-label"><strong>{ring[0]?.value || 0}<small>%</small></strong><span>done</span></div></div><div className="completion-copy"><strong>Care is a practice.</strong><p>Every small check-in adds up to a thriving space.</p><div className="completion-legend"><span><i className="legend-dot green-dot" /> Completed</span><span><i className="legend-dot pale-dot" /> Still growing</span></div></div></div><div className="consistency-foot"><span><ArrowUpRight size={14} /> Your recent activity</span><Link to="/reminders">View care history <ChevronRight size={14} /></Link></div></article>
      </section>

      <section className="surface recent-surface"><div className="section-heading"><div><span className="eyebrow">LITTLE WINS</span><h2>Recent care</h2></div><Link to="/reminders?status=completed" className="subtle-link">Full history <ChevronRight size={15} /></Link></div>{data?.recentActivity?.length ? <div className="recent-row-list">{data.recentActivity.map((item) => <div className="recent-row" key={item._id}><span className="recent-check"><Check size={14} /></span><span className="recent-copy"><strong>{item.title}</strong><small>{item.plantName} <span>·</span> {item.activity}</small></span><time>{formatDate(item.completedAt, { month: 'short', day: 'numeric' })}</time></div>)}</div> : <div className="empty-inline"><span>No completed care moments yet. They’ll show up here.</span><Link to="/reminders">Browse care tasks <ChevronRight size={14} /></Link></div>}</section>
    </div>
  );
}

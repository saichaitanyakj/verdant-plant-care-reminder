import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, Clock3, Droplets, Leaf, Pencil, Plus, Sprout, Sun, Wind } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDate, formatTime, getError, plantPhoto } from '../utils';

export default function PlantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const loadPlant = () => api.get(`/plants/${id}`).then(({ data: result }) => setData(result)).catch((error) => toast.error(getError(error))).finally(() => setLoading(false));
  useEffect(() => { loadPlant(); }, [id]);
  const completeReminder = async (reminderId) => {
    try {
      await api.post(`/reminders/${reminderId}/complete`);
      toast.success('A lovely bit of care, done.');
      loadPlant();
    } catch (error) { toast.error(getError(error)); }
  };
  if (loading) return <div className="page-skeleton"><span /><span /></div>;
  if (!data) return <div className="reminders-empty"><h2>Plant not found</h2><Link to="/plants" className="button button-primary">Back to plants</Link></div>;
  const { plant, reminders, history } = data;
  const next = reminders.find((item) => ['upcoming', 'overdue'].includes(item.status));
  return (
    <div className="plant-detail-page"><Link to="/plants" className="back-link"><ArrowLeft size={15} />All plants</Link><section className="detail-hero"><div className="detail-image"><img src={plantPhoto(plant)} alt={plant.name} /><span className="detail-category">{plant.category}</span></div><div className="detail-intro"><span className="eyebrow">A MEMBER OF YOUR GARDEN</span><div className="detail-title-row"><div><h2>{plant.name}</h2><p className="detail-scientific">{plant.scientificName || 'A little green companion'}</p></div><span className={`health-label ${plant.healthStatus === 'Needs attention' ? 'warning-label' : ''}`}><i />{plant.healthStatus}</span></div><p className="detail-description">{plant.description || 'Every plant has its own rhythm. Keep learning what makes this one feel at home.'}</p><div className="detail-actions"><button className="button button-primary" onClick={() => navigate(`/reminders?new=1&plant=${plant._id}`)}><Plus size={16} />Schedule care</button><button className="button button-outline" onClick={() => navigate(`/plants?edit=${plant._id}`)}><Pencil size={15} />Edit plant</button></div><div className="detail-next-care"><span className="next-care-icon"><Droplets size={18} /></span><div><small>NEXT WATERING</small><strong>{formatDate(plant.nextWateringDate, { weekday: 'long', month: 'long', day: 'numeric' })}</strong></div><span className="next-care-frequency">Every {plant.wateringFrequencyDays} days</span></div></div></section>
      <div className="detail-columns"><div className="detail-left"><section className="surface detail-care-surface"><div className="section-heading"><div><span className="eyebrow">GETTING TO KNOW IT</span><h2>Care guide</h2></div><Sprout className="muted-icon" size={18} /></div><div className="care-guide-grid"><div className="guide-item"><span className="guide-icon water-guide"><Droplets size={18} /></span><div><small>Watering rhythm</small><strong>Every {plant.wateringFrequencyDays} days</strong></div></div><div className="guide-item"><span className="guide-icon sun-guide"><Sun size={18} /></span><div><small>Light preference</small><strong>{plant.sunlight || 'Not specified'}</strong></div></div><div className="guide-item"><span className="guide-icon soil-guide"><Wind size={18} /></span><div><small>Soil type</small><strong>{plant.soilType || 'Not specified'}</strong></div></div><div className="guide-item"><span className="guide-icon feed-guide"><Leaf size={18} /></span><div><small>Fertilizing</small><strong>{plant.fertilizingFrequency || 'Not specified'}</strong></div></div><div className="guide-item"><span className="guide-icon date-guide"><CalendarDays size={18} /></span><div><small>Planted on</small><strong>{formatDate(plant.plantedAt, { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div></div></div>{plant.notes && <div className="plant-note"><span>CARE NOTES</span><p>{plant.notes}</p></div>}</section>
        <section className="surface detail-history-surface"><div className="section-heading"><div><span className="eyebrow">ALL THE LITTLE WINS</span><h2>Care history</h2></div><Clock3 size={18} className="muted-icon" /></div>{history.length ? <div className="history-list">{history.map((item) => <div className="history-row" key={item._id}><span className="history-check">✓</span><span><strong>{item.title}</strong><small>{item.activity}</small></span><time>{formatDate(item.completedAt, { month: 'short', day: 'numeric', year: 'numeric' })}</time></div>)}</div> : <div className="empty-inline"><span>Your completed care moments will find a home here.</span></div>}</section></div>
        <aside className="surface detail-reminders-surface"><div className="section-heading"><div><span className="eyebrow">UP NEXT</span><h2>Care reminders</h2></div><button className="icon-button tiny-more" title="Schedule care" onClick={() => navigate(`/reminders?new=1&plant=${plant._id}`)}><Plus size={18} /></button></div>{reminders.filter((item) => ['upcoming', 'overdue'].includes(item.status)).length ? <div className="detail-reminder-list">{reminders.filter((item) => ['upcoming', 'overdue'].includes(item.status)).map((item) => <div className="detail-reminder" key={item._id}><span className="reminder-activity-icon"><Droplets size={16} /></span><span><strong>{item.title}</strong><small>{formatDate(item.scheduledAt)} at {formatTime(item.scheduledAt)}</small></span><button className="icon-button" title="Mark as completed" onClick={() => completeReminder(item._id)} style={{ padding: 4, width: 28, height: 28, marginRight: 4, flexShrink: 0 }}><Check size={14} /></button><i className={item.status === 'overdue' ? 'overdue-dot' : ''} /></div>)}</div> : <div className="empty-state compact detail-empty"><span className="empty-illustration"><CalendarDays size={22} /></span><strong>No care planned yet.</strong><p>Give this plant a gentle nudge.</p><button className="text-button" onClick={() => navigate(`/reminders?new=1&plant=${plant._id}`)}>Add a reminder <span>→</span></button></div>}<button className="detail-all-reminders" onClick={() => navigate('/reminders')}>View all reminders <span>→</span></button></aside></div>
    </div>
  );
}

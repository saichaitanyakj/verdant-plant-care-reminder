import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowDownAZ, CalendarDays, Check, ChevronDown, Flower2, Leaf, MoreHorizontal, Pencil, Plus, Search, SlidersHorizontal, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { formatDate, getError, plantPhoto } from '../utils';

const categories = ['Indoor Plants', 'Outdoor Plants', 'Succulents', 'Flowering Plants', 'Herbs', 'Vegetables', 'Trees', 'Other'];
const emptyPlant = { name: '', scientificName: '', category: 'Indoor Plants', wateringFrequencyDays: 7, sunlight: '', soilType: '', fertilizingFrequency: '', plantedAt: '', description: '', notes: '', healthStatus: 'Thriving', image: '' };

export default function PlantsPage() {
  const [plants, setPlants] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All plants');
  const [sort, setSort] = useState('name');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPlant);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);
  const load = async () => {
    try { const { data } = await api.get('/plants', { params: { search, category, sort } }); setPlants(data.plants); }
    catch (error) { toast.error(getError(error)); }
  };
  useEffect(() => { load(); }, [search, category, sort]);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  useEffect(() => {
    if (searchParams.has('new')) openForm();
    const editId = searchParams.get('edit');
    if (editId && plants.length) { const found = plants.find((item) => item._id === editId); if (found) openForm(found); }
  }, [searchParams, plants]);
  const filteredCategories = ['All plants', ...categories];
  const openForm = (plant = null) => {
    setEditing(plant);
    setForm(plant ? { ...emptyPlant, ...plant, plantedAt: plant.plantedAt ? new Date(plant.plantedAt).toISOString().slice(0, 10) : '' } : emptyPlant);
    setPhoto(null);
    setModal(true);
    setSearchParams({});
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      let image = form.image;
      if (photo) { const body = new FormData(); body.append('image', photo); const upload = await api.post('/plants/upload', body); image = upload.data.image; }
      const payload = { ...form, image, wateringFrequencyDays: Number(form.wateringFrequencyDays), plantedAt: form.plantedAt || null };
      if (editing) await api.put(`/plants/${editing._id}`, payload); else await api.post('/plants', payload);
      toast.success(editing ? 'Plant details updated.' : `${form.name} joined your garden.`);
      setModal(false); setSearchParams({}); await load();
    } catch (error) { toast.error(getError(error)); }
    finally { setBusy(false); }
  };
  const remove = async (plant) => {
    if (!window.confirm(`Remove ${plant.name} from your garden?`)) return;
    try { await api.delete(`/plants/${plant._id}`); toast.success('Plant removed.'); await load(); }
    catch (error) { toast.error(getError(error)); }
  };
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <div className="plants-page">
      <div className="collection-strip"><div className="collection-stat"><span className="collection-icon"><Leaf size={17} /></span><span><strong>{plants.length}</strong><small>plant{plants.length === 1 ? '' : 's'} in your space</small></span></div><span className="collection-divider" /><div className="collection-stat secondary-stat"><span className="collection-icon pale"><CalendarDays size={17} /></span><span><strong>{plants.filter((plant) => plant.nextWateringDate && new Date(plant.nextWateringDate) <= new Date()).length}</strong><small>could use a drink</small></span></div><div className="strip-leaves"><span>GROWING TOGETHER</span><i>✳</i><i>✳</i></div></div>
      <div className="plant-toolbar"><div className="search-field"><Search size={17} /><input ref={searchInputRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a plant..." aria-label="Search plants" /><kbd>⌘ K</kbd></div><div className="toolbar-filters"><label className="select-wrap"><SlidersHorizontal size={15} /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">{filteredCategories.map((value) => <option key={value}>{value}</option>)}</select><ChevronDown size={14} /></label><label className="select-wrap sort-select"><ArrowDownAZ size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort plants"><option value="name">A to Z</option><option value="createdAt">Recently added</option></select><ChevronDown size={14} /></label><button className="button button-primary toolbar-add" onClick={() => openForm()}><Plus size={16} />Add plant</button></div></div>
      {plants.length ? <div className="plants-grid">{plants.map((plant, index) => <article className="plant-card" key={plant._id} style={{ '--card-index': index }}><Link to={`/plants/${plant._id}`} className="plant-card-image"><img src={plantPhoto(plant)} alt={plant.name} /><span className="plant-category-tag">{plant.category}</span><button className="card-menu icon-button" title="Edit plant" onClick={(event) => { event.preventDefault(); event.stopPropagation(); openForm(plant); }}><MoreHorizontal size={19} /></button></Link><div className="plant-card-body"><div className="plant-name-line"><div><Link to={`/plants/${plant._id}`} className="plant-name">{plant.name}</Link><span className="plant-scientific">{plant.scientificName || 'A little green companion'}</span></div><span className={`health-dot ${plant.healthStatus === 'Needs attention' ? 'health-warning' : plant.healthStatus === 'Recovering' ? 'health-recovering' : ''}`} title={plant.healthStatus} /></div><div className="plant-care-stats"><span><span className="mini-icon water-mini">◌</span>Every {plant.wateringFrequencyDays} days</span><span><CalendarDays size={13} />Next {formatDate(plant.nextWateringDate)}</span></div><div className="plant-card-footer"><span className={`health-label ${plant.healthStatus === 'Needs attention' ? 'warning-label' : ''}`}><i />{plant.healthStatus}</span><div className="card-actions"><button className="icon-button" title="Edit plant" onClick={() => openForm(plant)}><Pencil size={15} /></button><button className="icon-button delete-icon" title="Delete plant" onClick={() => remove(plant)}><Trash2 size={15} /></button><Link to={`/plants/${plant._id}`} className="details-link">Details <span>↗</span></Link></div></div></div></article>)}</div> : <div className="plants-empty"><div className="empty-plant-art"><img src="https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=750&q=85" alt="Potted plant by a bright window" /><span><Flower2 size={24} /></span></div><div><span className="eyebrow">A NEW LEAF</span><h2>{search || category !== 'All plants' ? 'No plants found.' : 'Your garden starts here.'}</h2><p>{search || category !== 'All plants' ? 'Try another name or category.' : 'Add your first plant and make this space your own.'}</p>{!search && category === 'All plants' && <button className="button button-primary" onClick={() => openForm()}><Plus size={16} />Add your first plant</button>}</div></div>}

      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(false); }}><section className="modal-panel plant-modal" role="dialog" aria-modal="true" aria-labelledby="plant-modal-title"><div className="modal-heading"><div><span className="eyebrow">A NEW GREEN FRIEND</span><h2 id="plant-modal-title">{editing ? 'Edit plant details' : 'Add a plant'}</h2></div><button className="icon-button" onClick={() => setModal(false)} aria-label="Close"><X size={20} /></button></div><form onSubmit={save} className="modal-form"><div className="form-grid"><label>Plant name<input name="name" required maxLength="100" value={form.name} onChange={update} placeholder="e.g. Monstera" /></label><label>Scientific name<input name="scientificName" value={form.scientificName} onChange={update} placeholder="e.g. Monstera deliciosa" /></label><label>Category<select name="category" value={form.category} onChange={update}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Water every (days)<input name="wateringFrequencyDays" type="number" min="1" max="365" required value={form.wateringFrequencyDays} onChange={update} /></label><label>Sunlight needs<input name="sunlight" value={form.sunlight} onChange={update} placeholder="Bright, indirect" /></label><label>Soil type<input name="soilType" value={form.soilType} onChange={update} placeholder="Well-draining potting mix" /></label><label>Fertilizing frequency<input name="fertilizingFrequency" value={form.fertilizingFrequency} onChange={update} placeholder="Monthly in spring and summer" /></label><label>Planting date<input name="plantedAt" type="date" value={form.plantedAt} onChange={update} /></label><label>Health status<select name="healthStatus" value={form.healthStatus} onChange={update}><option>Thriving</option><option>Needs attention</option><option>Recovering</option></select></label><label className="upload-field">Plant photo<span className="upload-control"><Upload size={15} />{photo?.name || (form.image ? 'Current photo saved' : 'Choose image, up to 5 MB')}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => setPhoto(event.target.files[0] || null)} /></span></label><label className="full-field">Description<textarea name="description" rows="2" value={form.description} onChange={update} placeholder="What makes this plant special?" /></label><label className="full-field">Care notes<textarea name="notes" rows="2" value={form.notes} onChange={update} placeholder="Anything you want to remember..." /></label></div><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add to my garden'}<Check size={16} /></button></div></form></section></div>}
    </div>
  );
}

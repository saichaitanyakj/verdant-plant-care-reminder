import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Leaf } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { messageFrom } from '../api';

export default function AuthPage({ onSignIn }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const register = mode === 'register';
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (register && form.password !== form.confirmPassword) return toast.error('Your passwords do not match.');
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, { name: form.name, email: form.email, password: form.password });
      onSignIn(data);
      toast.success(register ? 'Your greenhouse is ready.' : 'Welcome back.');
    } catch (error) { toast.error(messageFrom(error)); }
    finally { setBusy(false); }
  };

  return (
    <main className="auth-shell">
      <section className="auth-photo" aria-label="Sunlit indoor plants">
        <div className="auth-brand"><span className="brand-mark"><Leaf size={19} /></span><span>verdant</span></div>
        <div className="auth-photo-copy">
          <span className="eyebrow light">A little more life, every day</span>
          <h1>Good things<br />grow with care.</h1>
          <p>Make room for the rituals that help your plants feel at home.</p>
        </div>
        <span className="photo-credit">Your garden, at your own pace.</span>
      </section>
      <section className="auth-panel">
        <div className="auth-mobile-brand"><span className="brand-mark"><Leaf size={18} /></span> verdant</div>
        <div className="auth-form-wrap">
          <span className="eyebrow">YOUR PERSONAL PLANT JOURNAL</span>
          <h2>{register ? 'Start your garden' : 'Welcome back'}</h2>
          <p className="auth-intro">{register ? 'A thoughtful home for every leaf, task, and growing season.' : 'Your plants have been waiting for you.'}</p>
          <form onSubmit={submit} className="auth-form">
            {register && <label>Full name<input name="name" autoComplete="name" required maxLength="80" value={form.name} onChange={update} placeholder="Jamie Green" /></label>}
            <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} placeholder="you@example.com" /></label>
            <label>Password<div className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} minLength="8" required value={form.password} onChange={update} placeholder="At least 8 characters" /><button type="button" className="icon-button password-toggle" title={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {register && <label>Confirm password<input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={form.confirmPassword} onChange={update} placeholder="Enter your password again" />{form.confirmPassword && form.password !== form.confirmPassword && <span className="field-note error-note">Passwords do not match yet.</span>}</label>}
            <button type="submit" className="button button-primary auth-submit" disabled={busy}>{busy ? 'One moment...' : register ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">{register ? 'Already have a garden here?' : 'New to Verdant?'} <button onClick={() => { setMode(register ? 'login' : 'register'); setForm({ name: '', email: form.email, password: '', confirmPassword: '' }); }}>{register ? 'Sign in' : 'Create an account'}</button></p>
          <div className="auth-footnote"><span /> A calmer kind of plant care</div>
        </div>
      </section>
    </main>
  );
}

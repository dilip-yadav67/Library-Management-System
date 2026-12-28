import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

// Har browser ka apna demo account, taaki ek user ka demo data doosre ko na dikhe
function getDemoAccount() {
  const saved = localStorage.getItem('lp_demo');
  if (saved) return JSON.parse(saved);
  const id = Math.random().toString(36).slice(2, 10);
  const account = { email: `demo_${id}@libraryhub.app`, password: `demo_${id}` };
  localStorage.setItem('lp_demo', JSON.stringify(account));
  return account;
}

// Login page ka CSS (responsive: mobile, tablet, laptop)
const styles = `
.lh-card, .lh-credit { zoom: 0.85; }
.lh-page { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 15px; padding: 16px; background: #0f172a; color: #cbd5e1; font-family: Arial, Helvetica, sans-serif; }
.lh-card { width: 100%; max-width: 516px; background: #1e293b; border: 1px solid #334155; border-radius: 16px; overflow: hidden; }
.lh-head { background: #4f46e5; padding: 16px 23px 12px; color: #fff; }
.lh-head h1 { margin: 0; font-size: clamp(26px, 7vw, 33px); }
.lh-head p { margin: 5px 0 0; font-size: 15px; color: #e0e7ff; }
.lh-body { padding: 20px 30px 56px; }
.lh-body h2 { margin: 0; font-size: clamp(28px, 8vw, 37px); color: #fff; }
.lh-body .lh-sub { margin: 4px 0 21px; font-size: clamp(16px, 4.5vw, 20px); }
.lh-body button { font-family: inherit; cursor: pointer; }
.lh-body button:disabled { opacity: .7; cursor: not-allowed; }
.lh-body button:focus-visible { outline: 3px solid #a5b4fc; outline-offset: 2px; }
.lh-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 25px; }
.lh-tabs button { height: 54px; border: 1px solid #475569; border-radius: 10px; background: #0f172a; color: #cbd5e1; font-size: 19px; }
.lh-tabs button.on { background: #f59e0b; border-color: #f59e0b; color: #0f172a; font-weight: 700; }
.lh-body label { display: block; margin-bottom: 18px; font-size: 17px; }
.lh-body input { display: block; width: 100%; height: 56px; margin-top: 6px; padding: 0 14px; background: #0f172a; color: #fff; border: 1px solid #475569; border-radius: 10px; font-size: 17px; }
.lh-body input:focus { border-color: #a5b4fc; box-shadow: 0 0 0 3px rgba(165, 180, 252, .25); }
.lh-body .lh-submit { display: block; width: 100%; height: 62px; margin-top: 27px; border: 0; border-radius: 10px; background: #f59e0b; color: #0f172a; font-size: 22px; font-weight: 700; }
.lh-body .lh-demo { display: block; margin: 21px auto 0; padding: 4px; border: 0; background: none; color: #a5b4fc; font-size: 20px; font-weight: 700; text-decoration: underline; text-underline-offset: 5px; }
.lh-credit { display: flex; align-items: center; gap: 10px; font-size: 17px; }
.lh-credit span { width: 32px; height: 32px; border-radius: 50%; background: #4f46e5; color: #fff; display: grid; place-items: center; font-size: 13px; font-weight: 700; }
.lh-credit b { color: #fff; margin-left: -3px; }

/* Mobile */
@media (max-width: 480px) {
  .lh-page { padding: 12px; }
  .lh-head { padding: 14px 18px 12px; }
  .lh-body { padding: 18px 18px 26px; }
  .lh-tabs button { height: 48px; font-size: 17px; }
  .lh-body input { height: 50px; }
  .lh-body .lh-submit { height: 54px; margin-top: 8px; font-size: 19px; }
}
`;

export default function Login({ mode }) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState(mode === 'signup' ? 'signup' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const isSignup = tab === 'signup';

  // Render free plan par pehli request slow ho sakti hai
  useEffect(() => {
    if (!busy) { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [busy]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const switchTab = (next) => { setTab(next); setErr(''); };

  const run = async (action) => {
    setErr('');
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(() => (isSignup
      ? signup(form.name, form.email, form.password)
      : login(form.email, form.password)));
  };

  const tryDemo = () => run(async () => {
    const { email, password } = getDemoAccount();
    try {
      await login(email, password);
    } catch {
      await signup('Demo User', email, password); // pehli baar: account + demo data ban jaata hai
    }
  });

  return (
    <main className="lh-page">
      <style>{styles}</style>
      <div className="lh-card">
        <header className="lh-head">
          <h1>LibraryHUB</h1>
          <p>AI-powered library management</p>
        </header>

        <form className="lh-body" onSubmit={submit}>
          <h2>{isSignup ? 'Create account' : 'Welcome back'}</h2>
          <p className="lh-sub">
            {isSignup ? 'Sign up to set up your library.' : 'Log in to open your dashboard.'}
          </p>

          <div className="lh-tabs">
            <button type="button" className={isSignup ? '' : 'on'} aria-pressed={!isSignup} onClick={() => switchTab('login')}>Log in</button>
            <button type="button" className={isSignup ? 'on' : ''} aria-pressed={isSignup} onClick={() => switchTab('signup')}>Sign up</button>
          </div>

          {isSignup && (
            <label>
              Name
              <input value={form.name} onChange={set('name')} autoComplete="name" required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={set('password')} autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={6} required />
          </label>

          {err && <div className="alert" role="alert">{err}</div>}
          {slow && <div className="hint">Server start ho raha hai, 30-60 sec lag sakte hain…</div>}

          <button className="lh-submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
          </button>
          <button type="button" className="lh-demo" onClick={tryDemo} disabled={busy}>Try demo</button>
        </form>
      </div>

      <footer className="lh-credit">
        <span aria-hidden="true">DY</span>
        Built by <b>Dilip Yadav</b>
      </footer>
    </main>
  );
}

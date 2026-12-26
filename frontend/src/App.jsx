import React, { useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, ChartNoAxesCombined, Flower2, Home, Image,
  LogOut, Menu, Settings, Users, History,
  Play, Pause, RotateCcw
} from 'lucide-react';
import api from './api';

const fallbackGods = [
  { id: 1, name: 'Shri Krishna', image_url: '' },
  { id: 2, name: 'Mahadev', image_url: '' },
  { id: 3, name: 'Shri Ram', image_url: '' },
  { id: 4, name: 'Hanuman Ji', image_url: '' },
  { id: 5, name: 'Ganesh Ji', image_url: '' },
  { id: 6, name: 'Mata Rani', image_url: '' },
  { id: 7, name: 'Vishnu Ji', image_url: '' },
  { id: 8, name: 'Lakshmi Mata', image_url: '' }
];

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(r => setUser(r.data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">🙏 हे प्रभु</div>;

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" onAuth={setUser} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuth={setUser} />} />
      <Route path="/admin-login" element={<AuthPage mode="login" admin onAuth={setUser} />} />
      <Route
        path="/*"
        element={
          user
            ? <Shell user={user} onLogout={() => setUser(null)} />
            : <Navigate to="/login" replace />
        }
      />
    </Routes>
  );
}

function AuthPage({ mode, admin = false, onAuth }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      if (mode === 'register') {
        await api.post('/auth/register', { name, email, password });
        setError('Account created. Please login.');
        return;
      }

      const { data } = await api.post('/auth/login', { email, password });

      if (admin && data.user.role !== 'ADMIN') {
        await api.post('/auth/logout');
        throw new Error('This account is not an admin account.');
      }

      if (!admin && data.user.role === 'ADMIN') {
        throw new Error('Please use Admin Login.');
      }

      onAuth(data.user);
      nav('/');
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="brand-mark">ॐ</div>
        <p className="eyebrow">A MOMENT WITH THE DIVINE</p>
        <h1>हे प्रभु</h1>
        <p className="muted">Naam Jap Karo, Mann Shaant Karo</p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Your name
              <input value={name} onChange={e => setName(e.target.value)} required placeholder="Enter your name" />
            </label>
          )}

          <label>
            Email address
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" />
          </label>

          <label>
            Password
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength="8" placeholder="At least 8 characters" />
          </label>

          {error && <p className="notice">{error}</p>}

          <button className="primary full" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'register' ? 'Create account' : admin ? 'Admin sign in' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'register'
            ? <>Already registered? <Link to="/login">Sign in</Link></>
            : <>New here? <Link to="/register">Create account</Link></>}
        </p>

        {!admin && <Link className="small-link" to="/admin-login">Admin login</Link>}
      </div>
    </main>
  );
}

function Shell({ user, onLogout }) {
  const [page, setPage] = useState(user.role === 'ADMIN' ? 'overview' : 'home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const go = () => setPage('jap');
    window.addEventListener('go-jap', go);
    return () => window.removeEventListener('go-jap', go);
  }, []);

  const navItems = user.role === 'ADMIN'
    ? [
        ['overview', 'Dashboard', Home],
        ['users', 'Users', Users],
        ['sessions', 'Login history', History],
        ['shloks', 'Daily shloks', BookOpen],
        ['gods', 'Gods Gallery', Image]
      ]
    : [
        ['home', 'Home', Home],
        ['jap', 'Naam Jap', Flower2],
        ['progress', 'My progress', ChartNoAxesCombined],
        ['gallery', 'Bhagwan gallery', Image],
        ['shloks', 'Shlok', BookOpen],
        ['settings', 'Settings', Settings]
      ];

  async function logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      onLogout();
    }
  }

  return (
    <div className="app-shell">
      <aside className={mobileOpen ? 'sidebar open' : 'sidebar'}>
        <div className="side-brand">
          <span>ॐ</span>
          <div>
            <b>हे प्रभु</b>
            <small>Devotional space</small>
          </div>
        </div>

        <nav>
          {navItems.map(([id, label, Icon]) => (
            <button
              key={id}
              className={page === id ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setPage(id);
                setMobileOpen(false);
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="user-mini">
            <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>
            <div>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>

          <button className="nav-item" onClick={logout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu />
          </button>

          <div>
            <span className="eyebrow">YOUR DAILY MOMENT OF PEACE</span>
            <h2>{navItems.find(x => x[0] === page)?.[1] || 'Hari smaran'}</h2>
          </div>

          <div className="top-date">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long'
            })}
          </div>
        </header>

        <section className="content">
          {user.role === 'ADMIN'
            ? <AdminPage page={page} />
            : <UserPage page={page} user={user} />}
        </section>
      </main>
    </div>
  );
}

function UserPage({ page }) {
  const [gods, setGods] = useState(fallbackGods);
  const [pref, setPref] = useState({
    bell_enabled: 1,
    jap_mode: 'MANUAL',
    selected_god_id: 1
  });
  const [shlok, setShlok] = useState(null);
  const [count, setCount] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [history, setHistory] = useState({ sessions: [], totals: {} });
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');

  const audio = useRef(null);
  const timer = useRef(null);
  const pending = useRef(0);

  useEffect(() => {
    api.get('/gods').then(r => {
      if (r.data.gods.length) setGods(r.data.gods);
    }).catch(() => {});

    api.get('/preferences').then(r => {
      if (r.data.preferences) setPref(r.data.preferences);
    }).catch(() => {});

    api.get('/shloks/today').then(r => setShlok(r.data.shlok)).catch(() => {});
    api.get('/jap/history').then(r => setHistory(r.data)).catch(() => {});
  }, []);

  const selected = gods.find(g => Number(g.id) === Number(pref.selected_god_id)) || gods[0];

  function bell() {
  if (!pref.bell_enabled) return;

  try {
    const templeBell = new Audio('/sound/temple-bell.mp3');

    templeBell.volume = 0.7;

    templeBell.addEventListener('loadedmetadata', () => {
      templeBell.currentTime = 0;
    });

    templeBell.play().then(() => {
      setTimeout(() => {
        templeBell.pause();
        templeBell.currentTime = 0;
      }, 2000);
    }).catch(err => {
      console.log('Bell playback error:', err);
    });

  } catch (err) {
    console.log('Bell error:', err);
  }
}

  async function ensureSession() {
    if (sessionId) return sessionId;

    const { data } = await api.post('/jap/start', {
      mode: pref.jap_mode,
      godId: selected?.id || null
    });

    setSessionId(data.sessionId);
    return data.sessionId;
  }

  async function japOnce() {
    const id = await ensureSession();
    setCount(c => c + 1);
    pending.current += 1;
    bell();

    if (pending.current >= 5) flush(id);
  }

  async function flush(id = sessionId) {
    if (!pending.current || !id) return;

    const n = pending.current;
    pending.current = 0;

    try {
      await api.post('/jap/save', {
        sessionId: id,
        totalJap: n,
        mode: pref.jap_mode,
        godId: selected?.id || null
      });
    } catch {
      pending.current += n;
      setMessage('Progress sync pending. Please check connection.');
    }
  }

  useEffect(() => {
    if (running) {
      timer.current = setInterval(() => japOnce().catch(() => setRunning(false)), 1200);
    } else {
      clearInterval(timer.current);
    }

    return () => clearInterval(timer.current);
  }, [running, sessionId, pref.bell_enabled, pref.jap_mode, selected?.id]);

  useEffect(() => {
    return () => {
      clearInterval(timer.current);
      if (sessionId && pending.current) flush(sessionId);
    };
  }, [sessionId]);

  async function savePrefs(next) {
    const updated = { ...pref, ...next };
    setPref(updated);

    try {
      const { data } = await api.put('/preferences', {
        selectedGodId: updated.selected_god_id,
        bellEnabled: !!updated.bell_enabled,
        japMode: updated.jap_mode
      });

      setPref(data.preferences);
    } catch {}
  }

  async function stop() {
    setRunning(false);
    await flush();
    setMessage('Jap progress saved.');
  }

  if (page === 'home') {
    return (
      <>
        <div className="hero-panel">
          <div className="hero-copy">
            <span className="eyebrow gold">WELCOME TO YOUR PEACEFUL SPACE</span>
            <h1>Har naam mein<br /><em>hai Prabhu.</em></h1>
            <p>Take a breath. Remember the divine. Begin your day with devotion.</p>
            <button className="gold-button" onClick={() => window.dispatchEvent(new CustomEvent('go-jap'))}>
              Start naam jap <span>→</span>
            </button>
          </div>
          <div className="hero-art">
            <div className="halo">ॐ</div>
            <div className="hero-caption">श्रद्धा • भक्ति • शांति</div>
          </div>
        </div>

        <div className="section-heading">
          <div>
            <span className="eyebrow">TODAY'S WISDOM</span>
            <h3>A thought for your soul</h3>
          </div>
          <span className="pill">Daily shlok</span>
        </div>

        <ShlokCard shlok={shlok} />

        <div className="quick-grid">
          <Stat title="Total jap" value={history.totals?.totalJap || 0} />
          <Stat title="Completed malas" value={history.totals?.totalMalas || 0} />
        </div>
      </>
    );
  }

  if (page === 'jap') {
    return (
      <JapPanel
        selected={selected}
        count={count}
        pref={pref}
        setPref={savePrefs}
        japOnce={japOnce}
        running={running}
        setRunning={setRunning}
        stop={stop}
        message={message}
      />
    );
  }

  if (page === 'gallery') {
    return (
      <div>
        <div className="section-heading">
          <div>
            <span className="eyebrow">CHOOSE YOUR DIVINE FORM</span>
            <h3>Your devotional companion</h3>
          </div>
        </div>

        <div className="god-grid">
          {gods.map(g => (
            <button
              key={g.id}
              className={Number(pref.selected_god_id) === Number(g.id) ? 'god-card chosen' : 'god-card'}
              onClick={() => savePrefs({ selected_god_id: g.id })}
            >
              <div className="god-image">
                {g.image_url
                  ? <img src={g.image_url} alt={g.name} />
                  : <span>ॐ</span>}
              </div>
              <b>{g.name}</b>
              <small>{Number(pref.selected_god_id) === Number(g.id) ? 'Selected' : 'Choose this'}</small>
            </button>
          ))}
        </div>

        <div className="panel">
          <h3>Use your own image</h3>
          <p className="muted">Paste a publicly accessible image URL for now. Cloudinary upload can be connected next.</p>
          <CustomImageForm
            onSave={async url => {
              await api.post('/custom-image', { imageUrl: url }).catch(() => {});
              setMessage('Image upload API will be connected in next integration step.');
            }}
          />
        </div>
      </div>
    );
  }

  if (page === 'progress') {
    return (
      <>
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR DEVOTION</span>
            <h3>Jap progress</h3>
          </div>
        </div>

        <div className="quick-grid">
          <Stat title="Total jap" value={history.totals?.totalJap || 0} />
          <Stat title="Completed malas" value={history.totals?.totalMalas || 0} />
        </div>

        <div className="panel">
          <h3>Recent jap sessions</h3>
          {history.sessions?.length
            ? history.sessions.map(s => (
                <div className="history-row" key={s.id}>
                  <div>
                    <b>{s.god_name || 'Naam Jap'}</b>
                    <small>{new Date(s.started_at).toLocaleString()}</small>
                  </div>
                  <strong>{s.total_jap} jap · {s.completed_malas} malas</strong>
                </div>
              ))
            : <p className="muted">Your jap sessions will appear here.</p>}
        </div>
      </>
    );
  }

  if (page === 'shloks') {
    return (
      <>
        <div className="section-heading">
          <div>
            <span className="eyebrow">WISDOM & DEVOTION</span>
            <h3>Today's shlok</h3>
          </div>
        </div>
        <ShlokCard shlok={shlok} />
      </>
    );
  }

  if (page === 'settings') {
    return (
      <div className="panel">
        <span className="eyebrow">PERSONALIZE YOUR SPACE</span>
        <h3>Settings</h3>

        <SettingToggle
          label="Bell sound"
          checked={!!pref.bell_enabled}
          onChange={v => savePrefs({ bell_enabled: v ? 1 : 0 })}
        />

        <div className="setting-row">
          <div>
            <b>Jap mode</b>
            <small>Choose how you want to count</small>
          </div>
          <select
            value={pref.jap_mode || 'MANUAL'}
            onChange={e => savePrefs({ jap_mode: e.target.value })}
          >
            <option value="MANUAL">Manual tap</option>
            <option value="AUTO">Automatic</option>
          </select>
        </div>
      </div>
    );
  }

  return null;
}

function JapPanel({ selected, count, pref, setPref, japOnce, running, setRunning, stop, message }) {
  const progress = count % 108;

  return (
    <div className="jap-layout">
      <div className="jap-main panel">
        <div className="jap-top">
          <span className="pill">108 bead mala</span>
          <SettingToggle
            label="Bell"
            checked={!!pref.bell_enabled}
            onChange={v => setPref({ bell_enabled: v ? 1 : 0 })}
          />
        </div>

        <div className="jap-deity">
          {selected?.image_url
            ? <img src={selected.image_url} alt={selected.name} />
            : <div className="deity-placeholder">ॐ</div>}
        </div>

        <span className="eyebrow">CHANT WITH DEVOTION</span>
        <h2>{selected?.name || 'Your chosen deity'}</h2>
        <p className="mantra">ॐ नमो भगवते वासुदेवाय</p>

        <div className="counter">{progress}<span> / 108</span></div>
        <div className="progress-track">
          <div style={{ width: `${progress / 108 * 100}%` }} />
        </div>

        <div className="counter-meta">
          <span>Mala {Math.floor(count / 108) + 1}</span>
          <span>{count} total jap</span>
        </div>

        <button className="jap-button" onClick={() => japOnce()}>
          🙏 <b>JAP</b><small>Tap once per chant</small>
        </button>

        <div className="jap-controls">
          <button className="secondary" onClick={() => setRunning(!running)}>
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? 'Pause auto jap' : 'Start auto jap'}
          </button>
          <button className="secondary" onClick={stop}>
            <RotateCcw size={16} /> Save progress
          </button>
        </div>

        {count > 0 && progress === 0 && (
          <p className="success-note">✨ Mala completed! May peace be with you.</p>
        )}

        {message && <p className="muted">{message}</p>}
      </div>

      <aside className="jap-side panel">
        <span className="eyebrow">YOUR PRACTICE</span>
        <h3>One breath, one name.</h3>
        <p className="muted">Every 108 chants complete one mala. Your progress is saved to your account.</p>

        <div className="side-stat">
          <b>{Math.floor(count / 108)}</b>
          <span>Malas completed this visit</span>
        </div>
        <div className="side-stat">
          <b>{progress}</b>
          <span>Beads in current mala</span>
        </div>

        <div className="divider-line" />
        <p className="muted small">Automatic jap runs while this page remains active. Keep the app open for continuous counting.</p>
      </aside>
    </div>
  );
}

function ShlokCard({ shlok }) {
  return (
    <div className="shlok-card">
      <div className="shlok-icon"><BookOpen /></div>

      {shlok ? (
        <>
          <span className="eyebrow gold">{shlok.reference || 'TODAY’S SHLOK'}</span>
          <h3>{shlok.sanskrit}</h3>
          <p>{shlok.hindi_meaning}</p>
          {shlok.english_meaning && <small>{shlok.english_meaning}</small>}
        </>
      ) : (
        <>
          <span className="eyebrow gold">TODAY’S SHLOK</span>
          <h3>आज का श्लोक शीघ्र ही यहाँ दिखाई देगा।</h3>
          <p>Admin weekly schedule set karne ke baad daily shlok show hoga.</p>
        </>
      )}
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <span>{title}</span>
      <b>{Number(value).toLocaleString('en-IN')}</b>
    </div>
  );
}

function SettingToggle({ label, checked, onChange }) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <i />
    </label>
  );
}

function CustomImageForm({ onSave }) {
  const [url, setUrl] = useState('');

  return (
    <form
      className="inline-form"
      onSubmit={e => {
        e.preventDefault();
        onSave(url);
      }}
    >
      <input
        type="url"
        placeholder="https://image-url..."
        value={url}
        onChange={e => setUrl(e.target.value)}
        required
      />
      <button className="primary">Save URL</button>
    </form>
  );
}

function AdminPage({ page }) {
  const [overview, setOverview] = useState({});
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [shloks, setShloks] = useState([]);
  const [form, setForm] = useState({
    title: '',
    sanskrit: '',
    hindiMeaning: '',
    englishMeaning: '',
    reference: ''
  });
  const [assign, setAssign] = useState({ day: '1', shlokId: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/overview').then(r => setOverview(r.data)).catch(() => {});
    api.get('/admin/users').then(r => setUsers(r.data.users)).catch(() => {});
    api.get('/admin/sessions').then(r => setSessions(r.data.sessions)).catch(() => {});
    api.get('/admin/shloks').then(r => setShloks(r.data.shloks)).catch(() => {});
  }, []);

  async function create(e) {
    e.preventDefault();

    try {
      await api.post('/admin/shloks', form);
      setMsg('Shlok created');

      const { data } = await api.get('/admin/shloks');
      setShloks(data.shloks);

      setForm({
        title: '',
        sanskrit: '',
        hindiMeaning: '',
        englishMeaning: '',
        reference: ''
      });
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not create shlok');
    }
  }

  async function assignDay(e) {
    e.preventDefault();

    try {
      await api.put(`/admin/shloks/day/${assign.day}`, {
        shlokId: Number(assign.shlokId)
      });
      setMsg('Weekly schedule updated');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not assign shlok');
    }
  }

  if (page === 'overview') {
    return (
      <>
        <div className="section-heading">
          <div>
            <span className="eyebrow">ADMINISTRATION</span>
            <h3>Dashboard overview</h3>
          </div>
          <span className="pill">Admin</span>
        </div>

        <div className="quick-grid four">
          <Stat title="Registered users" value={overview.totalUsers || 0} />
          <Stat title="Active sessions" value={overview.activeSessions || 0} />
          <Stat title="Total jap" value={overview.totalJap || 0} />
          <Stat title="Completed malas" value={overview.totalMalas || 0} />
        </div>

        <div className="panel">
          <h3>Welcome, Admin</h3>
          <p className="muted">Manage users, review login activity and maintain the seven-day shlok schedule.</p>
        </div>
      </>
    );
  }

  if (page === 'users') {
    return (
      <DataTable
        title="Registered users"
        headers={['Name', 'Email', 'Role', 'Joined']}
        rows={users.map(u => [
          u.name,
          u.email,
          u.role,
          new Date(u.created_at).toLocaleDateString()
        ])}
      />
    );
  }

  if (page === 'sessions') {
    return (
      <DataTable
        title="Login / logout history"
        headers={['User', 'Login', 'Logout', 'Last seen', 'Status']}
        rows={sessions.map(s => [
          s.name,
          new Date(s.login_at).toLocaleString(),
          s.logout_at ? new Date(s.logout_at).toLocaleString() : '—',
          s.last_seen ? new Date(s.last_seen).toLocaleString() : '—',
          s.session_status
        ])}
      />
    );
  }

  if (page === 'shloks') {
    return (
      <div className="admin-shloks">
        <div className="panel">
          <h3>Add a shlok</h3>

          <form onSubmit={create} className="stack-form">
            {[
              ['title', 'Title'],
              ['sanskrit', 'Sanskrit text'],
              ['hindiMeaning', 'Hindi meaning'],
              ['englishMeaning', 'English meaning'],
              ['reference', 'Reference']
            ].map(([k, l]) => (
              <label key={k}>
                {l}
                {k === 'sanskrit' || k === 'hindiMeaning'
                  ? <textarea required={k !== 'englishMeaning'} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
                  : <input value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />}
              </label>
            ))}
            <button className="primary">Add shlok</button>
          </form>
        </div>

        <div className="panel">
          <h3>Assign weekly shlok</h3>

          <form onSubmit={assignDay} className="stack-form">
            <label>
              Day
              <select value={assign.day} onChange={e => setAssign({ ...assign, day: e.target.value })}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d, i) => (
                  <option value={i + 1} key={d}>{d}</option>
                ))}
              </select>
            </label>

            <label>
              Shlok
              <select required value={assign.shlokId} onChange={e => setAssign({ ...assign, shlokId: e.target.value })}>
                <option value="">Select shlok</option>
                {shloks.map(s => (
                  <option value={s.id} key={s.id}>{s.title || s.reference || `Shlok ${s.id}`}</option>
                ))}
              </select>
            </label>

            <button className="primary">Save schedule</button>
          </form>

          <p className="muted small">The assigned shlok repeats on the same weekday every week.</p>
          {msg && <p className="success-note">{msg}</p>}
        </div>

        <DataTable
          title="Shlok collection"
          headers={['ID', 'Title', 'Reference']}
          rows={shloks.map(s => [s.id, s.title, s.reference])}
        />
      </div>
    );
  }

  if (page === 'gods') {
    return <GodsManagement />;
  }

  return (
    <div className="panel">
      <h3>Admin</h3>
      <p>Choose a section from the sidebar.</p>
    </div>
  );
}

function GodsManagement() {
  const [gods, setGods] = useState([]);
  const [urls, setUrls] = useState({});
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function loadGods() {
    try {
      const { data } = await api.get('/gods');
      setGods(data.gods || []);
    } catch (e) {
      setMsg('Could not load Bhagwan gallery.');
    }
  }

  useEffect(() => {
    loadGods();
  }, []);

  async function saveImage(id) {
    const imageUrl = (urls[id] || '').trim();

    if (!imageUrl || (!imageUrl.startsWith('https://') && !imageUrl.startsWith('http://'))) {
      setMsg('Please enter a valid public image URL.');
      return;
    }

    setBusyId(id);
    setMsg('');

    try {
      await api.put(`/admin/gods/${id}/image`, { imageUrl });
      setMsg('Image updated successfully!');
      await loadGods();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not update image.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h3>Gods Gallery Management</h3>
        </div>
      </div>

      <p className="muted">
        Paste a publicly accessible image URL for each Bhagwan. The updated image will appear in the user gallery.
      </p>

      <div className="god-grid">
        {gods.map(g => (
          <div className="god-card" key={g.id}>
            <div className="god-image">
              {g.image_url
                ? <img src={g.image_url} alt={g.name} />
                : <span>ॐ</span>}
            </div>

            <b>{g.name}</b>

            <input
              type="url"
              placeholder="Paste public image URL"
              value={urls[g.id] ?? g.image_url ?? ''}
              onChange={e => setUrls({ ...urls, [g.id]: e.target.value })}
            />

            <button
              className="primary"
              disabled={busyId === g.id}
              onClick={() => saveImage(g.id)}
            >
              {busyId === g.id ? 'Saving...' : 'Save Image'}
            </button>
          </div>
        ))}
      </div>

      {msg && <p className="success-note">{msg}</p>}
    </div>
  );
}

function DataTable({ title, headers, rows }) {
  return (
    <div className="panel table-panel">
      <h3>{title}</h3>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>{headers.map(h => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => <td key={j}>{c ?? '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>

        {!rows.length && <p className="muted">No records yet.</p>}
      </div>
    </div>
  );
}

export default App;
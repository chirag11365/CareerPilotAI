import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { profileApi } from '../api/queries.js';

export function ProfilePage() {
  const cache = useQueryClient();
  const [profile, setProfile] = useState(null); const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState(''); const [error, setError] = useState('');
  async function refresh() { const [p, h] = await Promise.all([profileApi.get(), profileApi.history()]); setProfile(p.profile); setHistory(h.history); }
  useEffect(() => { refresh().catch((e) => setError(e.response?.data?.message || 'Unable to load profile')); }, []);
  async function upload(event) { event.preventDefault(); const form = event.currentTarget; const file = form.elements.resume.files[0]; if (!file) return; setNotice(''); setError('');
    try { const result = await profileApi.uploadResume(file); setProfile(result.profile); await refresh(); await Promise.all(['profile','profile-history','internships','matches','resume-versions','applications','notifications','analytics'].map((key) => cache.invalidateQueries({ queryKey: [key] }))); setNotice('Resume replaced. Your matching and preparation pipeline was reset.'); form.reset(); }
    catch (e) { setError(e.response?.data?.message || 'Resume upload failed'); }
  }
  async function savePreferences(event) { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    try { const result = await profileApi.updatePreferences(data); setProfile(result.profile); await Promise.all(['profile','internships','matches','analytics'].map((key) => cache.invalidateQueries({ queryKey: [key] }))); setNotice('Preferences saved.'); }
    catch (e) { setError(e.response?.data?.message || 'Could not save preferences'); }
  }
  if (!profile && !error) return <main className="shell"><p>Loading profile…</p></main>;
  return <main className="shell">
    <header className="topbar"><div><div className="eyebrow">CAREERPILOT AI</div><h1>Your Profile</h1></div></header>
    {notice && <div className="notice">{notice}</div>}{error && <div className="error">{error}</div>}
    <section className="grid two">
      <article className="card"><h2>Resume</h2><p className="muted">Upload a PDF up to 5 MB. A new resume replaces your current profile.</p><form onSubmit={upload}><label>PDF resume<input name="resume" type="file" accept="application/pdf,.pdf" required /></label><button className="button">Upload resume</button></form>
        <h3>Extracted skills</h3><div className="chips">{(profile?.skills || []).length ? profile.skills.map((skill) => <span key={skill} className="chip">{skill}</span>) : <span className="muted">Upload a resume to extract skills.</span>}</div>
      </article>
      <article className="card"><h2>Preferences</h2><form onSubmit={savePreferences}><label>Roles<input name="roles" defaultValue={profile?.preferences?.roles?.join(', ') || ''} placeholder="Frontend, Data Analyst" /></label><label>Location<input name="location" defaultValue={profile?.preferences?.location || ''} /></label><label>Work mode<input name="workMode" defaultValue={profile?.preferences?.workMode || ''} placeholder="Remote, Hybrid, On-site" /></label><label>Stipend range<input name="stipendRange" defaultValue={profile?.preferences?.stipendRange || ''} /></label><button className="button">Save preferences</button></form></article>
    </section>
    <section className="grid three details"><article className="card"><h2>Projects</h2><Lines items={profile?.projects} /></article><article className="card"><h2>Experience</h2><Lines items={profile?.experience} /></article><article className="card"><h2>Education</h2><Lines items={profile?.education} /></article></section>
    <section className="card history"><h2>Resume history</h2>{history.length ? history.map((item) => <div className="history-row" key={item._id}><div><strong>{item.label}</strong><p className="muted">Replaced {new Date(item.supersededAt || item.createdAt).toLocaleDateString()} · {item.matchCount} matches · {item.highMatchCount} high matches · {item.resumeVersionCount} tailored versions</p><div className="chips">{item.skills?.map((s) => <span className="chip" key={s}>{s}</span>)}</div><p className="muted">Top matches: {item.topMatches?.map((m) => `${m.title} at ${m.company} (${m.score})`).join(' · ') || 'None'}</p></div></div>) : <p className="muted">Superseded resumes and their results will appear here.</p>}</section>
  </main>;
}
function Lines({ items }) { return items?.length ? <ul>{items.map((item, i) => <li key={`${item}-${i}`}>{item}</li>)}</ul> : <p className="muted">No information extracted yet.</p>; }

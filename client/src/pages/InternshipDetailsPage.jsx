import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, ExternalLink, Sparkles } from 'lucide-react';
import { applicationApi, internshipApi, materialApi, matchApi, skillGapApi } from '../api/queries.js';

export function InternshipDetailsPage() {
  const { id } = useParams(); const cache = useQueryClient(); const [notice, setNotice] = useState('');
  const internships = useQuery({ queryKey: ['internships'], queryFn: internshipApi.list });
  const matches = useQuery({ queryKey: ['matches'], queryFn: matchApi.list });
  const gaps = useQuery({ queryKey: ['skill-gap', id], queryFn: () => skillGapApi.get(id) });
  const versions = useQuery({ queryKey: ['resume-versions'], queryFn: materialApi.list });
  const internship = internships.data?.internships?.find((item) => String(item._id) === id);
  const match = matches.data?.matches?.find((item) => String(item.internshipId) === id) || internship?.match;
  const version = useMemo(() => versions.data?.resumeVersions?.find((item) => String(item.internshipId) === id), [versions.data, id]);
  const invalidate = async () => Promise.all(['resume-versions','applications','analytics','notifications','matches','internships'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const generate = useMutation({ mutationFn: () => materialApi.generate(id), onSuccess: async () => { await invalidate(); setNotice('Tailored resume version generated. Review it before applying.'); } });
  const approve = useMutation({ mutationFn: () => materialApi.approve(version._id), onSuccess: async () => { await cache.invalidateQueries({ queryKey: ['resume-versions'] }); setNotice('Resume version approved.'); } });
  const apply = useMutation({ mutationFn: () => applicationApi.create({ internshipId: id, status: 'APPLIED' }), onSuccess: async () => { await invalidate(); setNotice('Application recorded.'); } });
  async function download() { const blob = await materialApi.downloadPdf(version._id); const url = URL.createObjectURL(blob); window.open(url, '_blank', 'noopener,noreferrer'); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  if (internships.isLoading) return <main className="page-content">Loading opportunity…</main>;
  if (!internship) return <main className="page-content"><div className="error">Opportunity not found. <Link to="/internships">Back to explorer</Link></div></main>;
  function applyWithResume() { const popup = window.open('about:blank', '_blank'); apply.mutate(undefined, { onSuccess: () => { if (popup) popup.location.href = internship.applyLink; else window.location.assign(internship.applyLink); }, onError: () => popup?.close() }); }
  return <main className="page-content"><Link to="/internships" className="back-link"><ArrowLeft size={16}/>All opportunities</Link><div className="page-title detail-title"><div><div className="eyebrow">{internship.source}</div><h1>{internship.title}</h1><p className="muted">{internship.company} · {internship.location}</p></div><span className="large-score">{match?.score ?? '—'}<small>{match ? '% match' : 'match pending'}</small></span></div>{notice && <div className="notice">{notice}</div>}
    <div className="dashboard-grid detail-layout"><div className="detail-main"><section className="card"><h2>About this role</h2><p className="description long">{internship.description}</p><h3>Skills required</h3><div className="chips">{internship.skillsRequired?.map((skill) => <span className="chip" key={skill}>{skill}</span>)}</div><button className="button external-apply" onClick={applyWithResume}>Apply externally <ExternalLink size={16}/></button></section>
        <section className="card"><div className="section-heading"><h2>Match breakdown</h2><button className="button secondary compact" onClick={() => cache.invalidateQueries({ queryKey: ['matches'] })}>Refresh</button></div>{match ? <><p>{match.reason}</p><div className="skill-columns"><div><h3>Matched skills</h3><div className="chips">{match.matchedSkills?.map((skill) => <span className="chip" key={skill}>{skill}</span>) || 'None'}</div></div><div><h3>Skills to strengthen</h3><div className="chips">{match.missingSkills?.map((skill) => <span className="chip missing" key={skill}>{skill}</span>) || 'None'}</div></div></div></> : <p className="muted">Generate matches from the explorer to see your fit.</p>}</section>
        <section className="card"><h2>Skill gap plan</h2>{gaps.data?.skillGap?.priorities?.length ? gaps.data.skillGap.priorities.map((item) => <div className="priority-row" key={item.skill}><span className={`priority ${item.priority.toLowerCase()}`}>{item.priority}</span><div><strong>{item.skill}</strong><p className="muted">{item.suggestedAction} Mini project: {item.miniProject}</p></div></div>) : <p className="muted">{gaps.isError ? 'Generate matches to create a role-specific learning plan.' : 'No skill gaps reported.'}</p>}</section></div>
      <aside className="detail-side"><section className="card"><div className="eyebrow">RESUME PREPARATION</div><h2>Tailored version</h2><p className="muted">Your original resume with the skills section reordered for this role.</p>{version ? <><ul className="change-list">{version.changeSummary?.map((line, i) => <li key={i}>{line}</li>)}</ul><pre className="resume-preview">{version.content}</pre><div className="action-row"><button className="button secondary" onClick={download}><Download size={16}/>View PDF</button>{!version.approved && <button className="button" onClick={() => approve.mutate()}>Approve</button>}</div>{version.approved && <span className="approved-label">Approved</span>}</> : <button className="button" onClick={() => generate.mutate()} disabled={generate.isPending}><Sparkles size={16}/>{generate.isPending ? 'Preparing…' : 'Generate resume version'}</button>}</section>
      {version && <section className="card"><h2>Apply with this resume</h2><p className="muted">Open the company’s application page and track your application.</p><button className="button" onClick={applyWithResume} disabled={!version.approved}><ExternalLink size={16}/>{version.approved ? 'Apply with updated resume' : 'Approve resume to apply'}</button></section>}</aside>
    </div>
  </main>;
}

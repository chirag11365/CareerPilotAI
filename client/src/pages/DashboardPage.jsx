import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, BriefcaseBusiness, Target } from 'lucide-react';
import { analyticsApi, applicationApi, internshipApi, matchApi, profileApi } from '../api/queries.js';
import { WorkflowGraph } from '../components/WorkflowGraph.jsx';

export function DashboardPage() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: profileApi.get });
  const matches = useQuery({ queryKey: ['matches'], queryFn: matchApi.list });
  const apps = useQuery({ queryKey: ['applications'], queryFn: applicationApi.list });
  const internships = useQuery({ queryKey: ['internships'], queryFn: internshipApi.list });
  const analytics = useQuery({ queryKey: ['analytics'], queryFn: analyticsApi.get });
  const opportunities = matches.data?.matches?.slice(0, 4) || [];
  const profileData = profile.data?.profile;
  return <main className="page-content"><div className="page-title"><div><div className="eyebrow">CAREER OVERVIEW</div><h1>Good to see you{profileData?.skills?.length ? '' : ' here'}.</h1><p className="muted">Your internship pipeline, from resume to outcome.</p></div><Link className="button" to="/internships">Explore roles <ArrowRight size={16}/></Link></div>
    <div className="metric-grid"><Metric icon={Target} label="Opportunities" value={internships.data?.internships?.length ?? '—'}/><Metric icon={Activity} label="Applications" value={apps.data?.applications?.length ?? '—'}/><Metric icon={BriefcaseBusiness} label="Interview rate" value={`${analytics.data?.analytics?.interviewRate ?? 0}%`}/></div>
    <WorkflowGraph/>
    <div className="dashboard-grid"><section className="card"><div className="section-heading"><div><div className="eyebrow">BEST FIT</div><h2>Ranked opportunities</h2></div><Link to="/internships">View all <ArrowRight size={15}/></Link></div>{opportunities.length ? opportunities.map((match) => <Link className="opportunity-row" key={match._id} to={`/internships/${match.internshipId}`}><div><strong>{match.internship?.title || 'Opportunity'}</strong><p className="muted">{match.internship?.company || 'Company'} · {match.internship?.location || 'Location not set'}</p></div><span className="score-pill">{match.score}%</span></Link>) : <p className="muted">Upload your resume, sync opportunities, and generate matches to get started.</p>}</section>
      <section className="card"><div className="eyebrow">PROFILE SNAPSHOT</div><h2>{profileData?.skills?.length ? `${profileData.skills.length} skills detected` : 'Add your resume'}</h2><div className="chips">{profileData?.skills?.slice(0, 8).map((skill) => <span className="chip" key={skill}>{skill}</span>)}</div><p className="muted">{profileData?.preferences?.roles?.join(', ') || 'Set preferred roles to personalize discovery.'}</p><Link to="/profile">Manage profile <ArrowRight size={15}/></Link></section></div>
    <section className="card tracker-preview"><div className="section-heading"><div><div className="eyebrow">TRACKER PREVIEW</div><h2>Recent applications</h2></div><Link to="/tracker">Open tracker <ArrowRight size={15}/></Link></div>{apps.data?.applications?.length ? apps.data.applications.slice(0, 3).map((app) => <div className="opportunity-row" key={app._id}><div><strong>{app.internship?.title || 'Internship'}</strong><p className="muted">{app.internship?.company || 'Company'}</p></div><span className="source-pill">{app.status}</span></div>) : <p className="muted">Save an opportunity to track your next step here.</p>}</section>
  </main>;
}
function Metric({ icon: Icon, label, value }) { return <section className="card metric"><span className="metric-icon"><Icon size={18}/></span><span className="muted">{label}</span><strong>{value}</strong></section>; }

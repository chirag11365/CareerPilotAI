import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/queries.js';

export function AnalyticsPage() {
  const query = useQuery({ queryKey: ['analytics'], queryFn: analyticsApi.get }); const data = query.data?.analytics;
  if (query.isLoading) return <main className="page-content">Loading analytics…</main>;
  if (query.error) return <main className="page-content"><div className="error">Unable to load analytics.</div></main>;
  const metrics = [['Applications', data.totalApplications], ['Interview rate', `${data.interviewRate}%`], ['Offer rate', `${data.offerRate}%`], ['Applied match average', `${data.matchScoreEffectiveness}%`]];
  return <main className="page-content"><div className="page-title"><div><div className="eyebrow">FEEDBACK</div><h1>Search analytics</h1><p className="muted">Use outcomes to tune your next move.</p></div></div><div className="metric-grid">{metrics.map(([label, value]) => <section className="card metric" key={label}><span className="muted">{label}</span><strong>{value}</strong></section>)}</div><div className="dashboard-grid"><section className="card"><h2>Skills across opportunities</h2>{data.topPerformingSkills.length ? data.topPerformingSkills.map((item) => <div className="skill-bar-row" key={item.skill}><strong>{item.skill}</strong><span className="skill-bar"><i style={{ width: `${Math.min(100, item.count * 18)}%` }}/></span><small>{item.count}</small></div>) : <p className="muted">Sync opportunities to compare your skills with current roles.</p>}</section><section className="card"><div className="eyebrow">RECOMMENDATION</div><h2>Your next move</h2><p className="recommendation">{data.recommendationNote}</p></section></div></main>;
}

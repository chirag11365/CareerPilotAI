import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { applicationApi } from '../api/queries.js';

const statuses = ['SAVED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];
export function ApplicationTrackerPage() {
  const cache = useQueryClient(); const [drafts, setDrafts] = useState({}); const query = useQuery({ queryKey: ['applications'], queryFn: applicationApi.list });
  const invalidate = async () => Promise.all(['applications','analytics','notifications'].map((key) => cache.invalidateQueries({ queryKey: [key] })));
  const update = useMutation({ mutationFn: ({ id, data }) => applicationApi.update(id, data), onSuccess: async () => { setDrafts({}); await invalidate(); } });
  const remove = useMutation({ mutationFn: applicationApi.remove, onSuccess: invalidate });
  const apps = query.data?.applications || [];
  const draftFor = (app) => drafts[app._id] || { status: app.status, nextActionDate: app.nextActionDate ? app.nextActionDate.slice(0,10) : '', notes: app.notes || '' };
  return <main className="page-content"><div className="page-title"><div><div className="eyebrow">APPLICATIONS</div><h1>Your tracker</h1><p className="muted">Keep the next step visible for every role.</p></div><span className="count-badge">{apps.length} applications</span></div>{query.error && <div className="error">Could not load applications.</div>}
    <div className="kanban">{statuses.map((status) => <section className="kanban-column" key={status}><div className="kanban-heading"><strong>{status}</strong><span>{apps.filter((app) => app.status === status).length}</span></div>{apps.filter((app) => app.status === status).map((app) => { const draft = draftFor(app); return <article className="card application-card" key={app._id}><strong>{app.internship?.title || 'Internship'}</strong><p className="muted">{app.internship?.company || 'Company'}</p><label>Status<select value={draft.status} onChange={(e) => setDrafts({ ...drafts, [app._id]: { ...draft, status: e.target.value } })}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label><label>Next action<input type="date" value={draft.nextActionDate} onChange={(e) => setDrafts({ ...drafts, [app._id]: { ...draft, nextActionDate: e.target.value } })}/></label><label>Notes<textarea rows="2" value={draft.notes} onChange={(e) => setDrafts({ ...drafts, [app._id]: { ...draft, notes: e.target.value } })}/></label><div className="card-actions"><button className="button compact" onClick={() => update.mutate({ id: app._id, data: draft })} disabled={update.isPending}>Save</button><button className="text-button danger" onClick={() => window.confirm('Delete this application?') && remove.mutate(app._id)}>Delete</button></div></article>; })}</section>)}</div>
    {!apps.length && <section className="card empty-state">Applications you save from the explorer will appear here.</section>}
  </main>;
}

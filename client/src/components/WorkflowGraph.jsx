import { useQuery } from '@tanstack/react-query';
import { Bell, BookOpenCheck, BriefcaseBusiness, ChartNoAxesCombined, FileText, Search, Sparkles, UserRound } from 'lucide-react';
import { applicationApi, internshipApi, materialApi, matchApi, notificationApi, profileApi } from '../api/queries.js';

export function WorkflowGraph() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: profileApi.get });
  const internships = useQuery({ queryKey: ['internships'], queryFn: internshipApi.list });
  const matches = useQuery({ queryKey: ['matches'], queryFn: matchApi.list });
  const materials = useQuery({ queryKey: ['resume-versions'], queryFn: materialApi.list });
  const apps = useQuery({ queryKey: ['applications'], queryFn: applicationApi.list });
  const notices = useQuery({ queryKey: ['notifications'], queryFn: notificationApi.list });
  const hasResume = !!profile.data?.profile?.resumeText;
  const matchRows = matches.data?.matches || [];
  const applicationRows = apps.data?.applications || [];
  const signals = [hasResume, hasResume && (internships.data?.internships?.length || 0) > 0, matchRows.length > 0, matchRows.some((match) => (match.matchedSkills?.length || 0) > 0 || (match.missingSkills?.length || 0) > 0), (materials.data?.resumeVersions?.length || 0) > 0, applicationRows.length > 0, applicationRows.some((app) => ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'].includes(app.status)), (notices.data?.notifications?.length || 0) > 0];
  const stages = [
    ['Profile', UserRound], ['Discovery', Search], ['Matching', TargetIcon], ['Skill-Gap', BookOpenCheck],
    ['Preparation', FileText], ['Tracker', BriefcaseBusiness], ['Feedback', ChartNoAxesCombined], ['Notification', Bell],
  ];
  const active = signals.filter(Boolean).length;
  return <section className="card workflow"><div className="section-heading"><div><div className="eyebrow">YOUR PIPELINE</div><h2>Workflow automation</h2></div><span className="count-badge">{active}/8 active</span></div><div className="workflow-track">{stages.map(([label, Icon], index) => <div className={`workflow-node ${signals[index] ? 'active' : ''}`} key={label}><Icon size={17}/><strong>{label}</strong><small>{signals[index] ? 'Active' : 'Waiting'}</small></div>)}</div></section>;
}

function TargetIcon(props) { return <Sparkles {...props}/>; }

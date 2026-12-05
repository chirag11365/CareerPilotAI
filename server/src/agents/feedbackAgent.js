export function buildAnalytics({ applications, matches, internships, profile }) {
  const totalApplications = applications.length;
  const interviews = applications.filter((app) => ['INTERVIEW', 'OFFER'].includes(app.status)).length;
  const offers = applications.filter((app) => app.status === 'OFFER').length;
  const appliedIds = new Set(applications.filter((app) => ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'].includes(app.status)).map((app) => String(app.internshipId)));
  const appliedMatches = matches.filter((match) => appliedIds.has(String(match.internshipId)));
  const matchScoreEffectiveness = appliedMatches.length ? Math.round(appliedMatches.reduce((sum, match) => sum + match.score, 0) / appliedMatches.length) : 0;
  const frequencies = new Map();
  for (const skill of profile?.skills || []) {
    const count = internships.filter((item) => (item.skillsRequired || []).some((required) => required.toLowerCase() === skill.toLowerCase())).length;
    if (count) frequencies.set(skill, count);
  }
  const recommendationNote = !totalApplications
    ? 'Save a few well-matched opportunities to start learning from your application outcomes.'
    : matchScoreEffectiveness >= 70
      ? 'Your applied opportunities are a strong fit. Keep tailoring your materials and following up on time.'
      : 'Consider prioritizing stronger matches and closing the most common skill gaps before applying.';
  return {
    totalApplications,
    interviewRate: totalApplications ? Math.round((interviews / totalApplications) * 100) : 0,
    offerRate: totalApplications ? Math.round((offers / totalApplications) * 100) : 0,
    matchScoreEffectiveness,
    topPerformingSkills: [...frequencies].map(([skill, count]) => ({ skill, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    recommendationNote,
  };
}

export function scoreInternship(profile, internship) {
  const userSkills = new Set((profile.skills || []).map((skill) => skill.toLowerCase()));
  const required = internship.skillsRequired || [];
  const matchedSkills = required.filter((skill) => userSkills.has(skill.toLowerCase()));
  const missingSkills = required.filter((skill) => !userSkills.has(skill.toLowerCase()));
  const skillScore = required.length ? Math.round((matchedSkills.length / required.length) * 80) : 45;
  const text = `${internship.title} ${internship.description}`.toLowerCase();
  const roleBoost = (profile.preferences?.roles || []).some((role) => role && text.includes(role.toLowerCase())) ? 10 : 0;
  const locationBoost = profile.preferences?.location && internship.location?.toLowerCase().includes(profile.preferences.location.toLowerCase()) ? 10 : 0;
  const score = Math.min(100, skillScore + roleBoost + locationBoost);
  return { score, matchedSkills, missingSkills, reason: `Matched ${matchedSkills.length} of ${required.length} listed skills${missingSkills.length ? `. Focus next on ${missingSkills.slice(0, 3).join(', ')}.` : '.'}` };
}

const skillHeading = /^(technical\s+skills|core\s+skills|key\s+skills|skill\s+set|technologies|technical\s+proficiencies|skills)\s*:?(.*)$/i;
const otherHeading = /^(summary|profile|objective|experience|work experience|education|projects|certifications|contact|awards)\s*:?.*$/i;

export function generateResumeVariant(profile, internship) {
  const original = String(profile.resumeText || '').replace(/\r\n/g, '\n');
  const required = internship.skillsRequired || [];
  const userSkills = profile.skills || [];
  const normalize = (value) => value.trim().toLowerCase();
  const matched = required.filter((skill) => userSkills.some((own) => normalize(own) === normalize(skill)));
  const missing = required.filter((skill) => !matched.some((own) => normalize(own) === normalize(skill)));
  const lines = original.split('\n');
  const start = lines.findIndex((line) => skillHeading.test(line.trim()));
  let content;
  const ordered = [...matched, ...userSkills.filter((skill) => !matched.some((item) => normalize(item) === normalize(skill)))];
  const skillsLine = ordered.join(', ');
  if (start >= 0) {
    const heading = lines[start].trim();
    const match = heading.match(skillHeading);
    if (match?.[2]?.trim()) {
      const prefix = heading.slice(0, heading.indexOf(':') + 1) || 'Skills:';
      lines[start] = `${prefix} ${skillsLine}`;
    } else {
      let end = start + 1;
      while (end < lines.length && lines[end].trim() && !otherHeading.test(lines[end].trim()) && !skillHeading.test(lines[end].trim())) end += 1;
      if (end > start + 1) {
        const prior = lines.slice(start + 1, end).join(', ').split(/[,|\/;\u2022]+/).map((item) => item.trim()).filter(Boolean);
        const additions = userSkills.filter((skill) => !prior.some((item) => normalize(item) === normalize(skill)));
        const all = [...matched, ...prior.filter((item) => !matched.some((skill) => normalize(skill) === normalize(item))), ...additions];
        lines.splice(start + 1, end - start - 1, all.join(', '));
      } else lines.splice(start + 1, 0, skillsLine);
    }
    content = lines.join('\n');
  } else {
    const firstSection = lines.findIndex((line) => otherHeading.test(line.trim()));
    const insertAt = firstSection >= 0 ? firstSection : Math.min(lines.length, 2);
    lines.splice(insertAt, 0, `Skills: ${skillsLine}`);
    content = lines.join('\n');
  }
  return {
    content,
    changeSummary: ['Reordered the skills already present in your resume to foreground this role’s requirements.', ...(missing.length ? [`Skills to strengthen: ${missing.join(', ')}.`] : ['Your listed skills cover the role’s stated requirements.']), 'Human approval required before using this version.'],
    matchedSkills: matched,
    missingSkills: missing,
    approved: false,
  };
}

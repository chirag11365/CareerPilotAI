export function buildSkillGapReport(match) {
  return {
    internshipId: match.internshipId,
    missingSkills: match.missingSkills || [],
    priorities: (match.missingSkills || []).map((skill, index) => ({
      skill, priority: index < 2 ? 'High' : 'Medium',
      suggestedAction: `Study ${skill} fundamentals and complete a small practical exercise.`,
      miniProject: `Build a focused demo that uses ${skill} and document what you learned.`,
    })),
  };
}

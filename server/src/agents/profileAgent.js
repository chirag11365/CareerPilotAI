import pdfParse from 'pdf-parse';
import { summarizeText } from '../utils/text.js';
import { generateEmbedding, generateLocalText } from '../services/ollamaService.js';

const knownSkills = ['javascript', 'typescript', 'react', 'node.js', 'express', 'mongodb', 'sql', 'python', 'java', 'html', 'css', 'tailwind', 'git', 'docker', 'aws', 'machine learning', 'communication', 'problem solving', 'figma', 'rest api', 'next.js', 'vite', 'postgresql', 'redis', 'kubernetes'];
const sectionLines = (text, labels) => text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 4 && labels.some((label) => new RegExp(label, 'i').test(line))).slice(0, 8);

export async function parseResume(buffer) {
  const parsed = await pdfParse(buffer);
  const resumeText = String(parsed.text || '').replace(/\u0000/g, '').trim();
  const lower = resumeText.toLowerCase();
  const skills = knownSkills.filter((skill) => lower.includes(skill));
  const [generatedSummary, embedding] = await Promise.all([
    generateLocalText(`Summarize this resume in two concise sentences without adding facts:\n${resumeText.slice(0, 8000)}`),
    generateEmbedding(resumeText),
  ]);
  return {
    resumeText,
    skills,
    projects: sectionLines(resumeText, ['project', 'built', 'developed']),
    experience: sectionLines(resumeText, ['experience', 'intern', 'worked']),
    education: sectionLines(resumeText, ['education', 'university', 'college', 'school', 'degree']),
    summary: generatedSummary || summarizeText(resumeText),
    embedding,
  };
}

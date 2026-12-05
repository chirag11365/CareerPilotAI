import { repository } from '../services/repository.js';
import { generateResumeVariant } from '../agents/applicationPreparationAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { textToPdf } from '../utils/pdf.js';

export const listMaterials = asyncHandler(async (req, res) => {
  const resumeVersions = await repository('resumeVersions').getAll({ userId: req.userId });
  resumeVersions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ resumeVersions });
});

export const generateMaterial = asyncHandler(async (req, res) => {
  const profile = await repository('profiles').getOne({ userId: req.userId });
  if (!profile?.resumeText) throw httpError(400, 'Upload a resume before tailoring it');
  const internship = await repository('internships').getById(req.body.internshipId);
  if (!internship) throw httpError(404, 'Internship not found');
  const match = await repository('matches').getOne({ userId: req.userId, internshipId: internship._id });
  const generated = generateResumeVariant(profile, internship);
  const resumeVersion = await repository('resumeVersions').create({ userId: req.userId, internshipId: internship._id, ...generated });
  const apps = repository('applications');
  const existing = await apps.getOne({ userId: req.userId, internshipId: internship._id });
  if (!existing) await apps.create({ userId: req.userId, internshipId: internship._id, status: 'PREPARING' });
  else if (['SAVED'].includes(existing.status)) await apps.updateById(existing._id, { status: 'PREPARING' });
  res.status(201).json({ resumeVersion: { ...resumeVersion, matchedSkills: generated.matchedSkills || match?.matchedSkills || [] } });
});

export const approveMaterial = asyncHandler(async (req, res) => {
  const version = await repository('resumeVersions').getById(req.body.resumeVersionId);
  if (!version || String(version.userId) !== String(req.userId)) throw httpError(404, 'Resume version not found');
  res.json({ resumeVersion: await repository('resumeVersions').updateById(version._id, { approved: true }) });
});

export const downloadMaterialPdf = asyncHandler(async (req, res) => {
  const version = await repository('resumeVersions').getById(req.params.id);
  if (!version || String(version.userId) !== String(req.userId)) throw httpError(404, 'Resume version not found');
  const internship = await repository('internships').getById(version.internshipId);
  const slug = `${internship?.company || 'internship'}-${internship?.title || 'resume'}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  res.type('application/pdf').set('Content-Disposition', `inline; filename="careerpilot-${slug}.pdf"`).send(textToPdf(version.content));
});

import { repository } from '../services/repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { notifyApplication } from '../agents/notificationAgent.js';
import { APPLICATION_STATUSES, progressedStatus } from '../agents/trackerAgent.js';

export const createApplication = asyncHandler(async (req, res) => {
  const internship = await repository('internships').getById(req.body.internshipId);
  if (!internship) throw httpError(404, 'Internship not found');
  const status = APPLICATION_STATUSES.includes(req.body.status) ? req.body.status : 'SAVED';
  const apps = repository('applications');
  let application = await apps.getOne({ userId: req.userId, internshipId: internship._id });
  if (!application) {
    application = await apps.create({ userId: req.userId, internshipId: internship._id, status, appliedAt: status === 'APPLIED' ? new Date().toISOString() : undefined, nextActionDate: req.body.nextActionDate || undefined, notes: req.body.notes || '' });
    await notifyApplication(req.userId, internship, status, true);
    if (status !== 'SAVED' && status !== 'PREPARING') await notifyApplication(req.userId, internship, status);
  } else {
    const nextStatus = progressedStatus(application.status, status);
    if (nextStatus !== application.status) {
      const patch = { status: nextStatus };
      if (nextStatus === 'APPLIED' && !application.appliedAt) patch.appliedAt = new Date().toISOString();
      application = await apps.updateById(application._id, patch);
      if (!['SAVED', 'PREPARING'].includes(nextStatus)) await notifyApplication(req.userId, internship, nextStatus);
    }
  }
  res.status(201).json({ application: { ...application, internship } });
});

export const listApplications = asyncHandler(async (req, res) => {
  const [applications, internships] = await Promise.all([repository('applications').getAll({ userId: req.userId }), repository('internships').getAll()]);
  res.json({ applications: applications.map((app) => ({ ...app, internship: internships.find((item) => String(item._id) === String(app.internshipId)) || null })).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)) });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const apps = repository('applications');
  const current = await apps.getById(req.params.id);
  if (!current || String(current.userId) !== String(req.userId)) throw httpError(404, 'Application not found');
  const patch = {};
  if (req.body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(req.body.status)) throw httpError(400, 'Invalid application status');
    patch.status = req.body.status;
  }
  if (req.body.notes !== undefined) patch.notes = String(req.body.notes).slice(0, 5000);
  if (req.body.nextActionDate !== undefined) patch.nextActionDate = req.body.nextActionDate || null;
  if (patch.status === 'APPLIED' && current.status !== 'APPLIED' && !current.appliedAt) patch.appliedAt = new Date().toISOString();
  const updated = await apps.updateById(current._id, patch);
  if (patch.status && patch.status !== current.status && !['SAVED', 'PREPARING'].includes(patch.status)) {
    const internship = await repository('internships').getById(current.internshipId);
    if (internship) await notifyApplication(req.userId, internship, patch.status);
  }
  res.json({ application: updated });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const app = await repository('applications').getById(req.params.id);
  if (!app || String(app.userId) !== String(req.userId)) throw httpError(404, 'Application not found');
  await repository('applications').deleteWhere({ _id: req.params.id });
  res.json({ success: true, id: req.params.id });
});

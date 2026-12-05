import { Router } from 'express';
import multer from 'multer';
import { getHistory, getProfile, updatePreferences, uploadResume } from '../controllers/profileController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (_req, file, callback) => {
  if (file.mimetype !== 'application/pdf') return callback(Object.assign(new Error('Only PDF resumes are allowed'), { status: 400 }));
  callback(null, true);
} });
router.get('/', getProfile);
router.get('/history', getHistory);
router.post('/upload-resume', upload.single('resume'), uploadResume);
router.patch('/preferences', updatePreferences);
export default router;

import { Router } from 'express';
import { getSkillGap } from '../controllers/matchController.js';
const router = Router(); router.get('/:internshipId', getSkillGap); export default router;

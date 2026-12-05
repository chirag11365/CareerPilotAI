import { Router } from 'express';
import { approveMaterial, downloadMaterialPdf, generateMaterial, listMaterials } from '../controllers/materialController.js';
const router = Router(); router.get('/', listMaterials); router.post('/generate', generateMaterial); router.post('/approve', approveMaterial); router.get('/:id/pdf', downloadMaterialPdf); export default router;

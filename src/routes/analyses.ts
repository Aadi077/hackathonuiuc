import { Router } from 'express';
import * as controller from '../controllers/analyses';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.post('/', asyncHandler(controller.createAnalysis));
router.get('/:analysisId/table', asyncHandler(controller.getTable));

export default router;

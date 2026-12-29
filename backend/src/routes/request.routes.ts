import { Router } from 'express';
import { handleCreateRequest, handleListRequests } from '../controllers/request.controller';

const router = Router();

router.get('/', handleListRequests);
router.post('/', handleCreateRequest);

export default router;

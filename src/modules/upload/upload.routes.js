import { Router } from 'express';
import { getUploadSignature, uploadImage } from './upload.controller.js';
import { verifyJWT } from '../../middlewares/authMiddleware.js';

const router = Router();

router.post('/signature', verifyJWT, getUploadSignature);
router.post('/', verifyJWT, uploadImage);

export default router;

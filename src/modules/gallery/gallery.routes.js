import { Router } from 'express';
import {
  getGalleryItems,
  getGalleryItemById,
  createGalleryItem,
  updateGalleryItem,
  quickUpdateGalleryItem,
  deleteGalleryItem,
  reorderGalleryItems,
} from './gallery.controller.js';
import { verifyJWT } from '../../middlewares/authMiddleware.js';
import { verifyAdmin } from '../../middlewares/adminMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import { galleryValidator } from './gallery.validator.js';

const router = Router();

router.get('/', getGalleryItems);
router.patch('/reorder', verifyJWT, verifyAdmin, reorderGalleryItems);
router.get('/:id', getGalleryItemById);
router.post('/', verifyJWT, verifyAdmin, validate(galleryValidator), createGalleryItem);
router.patch('/:id/quick', verifyJWT, verifyAdmin, quickUpdateGalleryItem);
router.put('/:id', verifyJWT, verifyAdmin, validate(galleryValidator), updateGalleryItem);
router.delete('/:id', verifyJWT, verifyAdmin, deleteGalleryItem);

export default router;

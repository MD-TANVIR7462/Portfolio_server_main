import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  getGalleryItemsService,
  getGalleryItemByIdService,
  createGalleryItemService,
  updateGalleryItemService,
  quickUpdateGalleryItemService,
  deleteGalleryItemService,
  reorderGalleryItemsService,
} from './gallery.service.js';

export const getGalleryItems = asyncHandler(async (req, res) => {
  const result = await getGalleryItemsService(req.query);
  return res.status(200).json(new ApiResponse(200, result, 'Gallery items fetched successfully'));
});

export const getGalleryItemById = asyncHandler(async (req, res) => {
  const item = await getGalleryItemByIdService(req.params.id);
  return res.status(200).json(new ApiResponse(200, item, 'Gallery item fetched successfully'));
});

export const createGalleryItem = asyncHandler(async (req, res) => {
  const item = await createGalleryItemService(req.body);
  return res.status(201).json(new ApiResponse(201, item, 'Gallery item created successfully'));
});

export const updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await updateGalleryItemService(req.params.id, req.body);
  return res.status(200).json(new ApiResponse(200, item, 'Gallery item updated successfully'));
});

export const quickUpdateGalleryItem = asyncHandler(async (req, res) => {
  const item = await quickUpdateGalleryItemService(req.params.id, req.body);
  return res.status(200).json(new ApiResponse(200, item, 'Gallery item updated successfully'));
});

export const deleteGalleryItem = asyncHandler(async (req, res) => {
  await deleteGalleryItemService(req.params.id);
  return res.status(200).json(new ApiResponse(200, {}, 'Gallery item deleted successfully'));
});

export const reorderGalleryItems = asyncHandler(async (req, res) => {
  const updated = await reorderGalleryItemsService(req.body.items);
  return res.status(200).json(new ApiResponse(200, updated, 'Gallery items reordered successfully'));
});

import { Gallery } from './gallery.model.js';
import { ApiError } from '../../utils/ApiError.js';

export const getGalleryItemsService = async ({
  category,
  featured,
  isActive,
  search,
  sortBy = 'order',
  sortOrder = 'asc',
  page = 1,
  limit = 24,
  all,
} = {}) => {
  const query = {};
  if (all !== 'true') {
    query.isActive = true;
  } else if (isActive !== undefined && isActive !== '' && isActive !== 'all') {
    query.isActive = isActive === 'true';
  }

  if (featured !== undefined && featured !== '' && featured !== 'all') {
    query.featured = featured === 'true';
  }

  if (category && category !== 'All') {
    query.category = new RegExp(`^${category.trim()}$`, 'i');
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { location: regex },
      { eventDate: regex },
      { clientName: regex },
      { tags: { $in: [regex] } },
    ];
  }

  const sortDirection = sortOrder === 'desc' ? -1 : 1;
  const sort = { [sortBy]: sortDirection };
  if (sortBy !== '_id') sort.createdAt = -1;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const total = await Gallery.countDocuments(query);
  const items = await Gallery.find(query).sort(sort).skip(skip).limit(limitNum);

  return {
    items,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  };
};

export const getGalleryItemByIdService = async (id) => {
  const item = await Gallery.findById(id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
};

export const createGalleryItemService = async (data) => {
  let nextOrder = data.order;
  if (nextOrder === undefined || nextOrder === null || nextOrder === '') {
    const highest = await Gallery.findOne().sort({ order: -1 }).select('order').lean();
    nextOrder = highest && typeof highest.order === 'number' ? highest.order + 1 : 1;
  }

  return await Gallery.create({
    ...data,
    order: Number(nextOrder),
  });
};

export const updateGalleryItemService = async (id, data) => {
  const updateData = { ...data };
  if (updateData.order !== undefined && updateData.order !== '') {
    updateData.order = Number(updateData.order);
  }

  const item = await Gallery.findByIdAndUpdate(id, { $set: updateData }, { new: true });
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
};

export const quickUpdateGalleryItemService = async (id, data) => {
  const allowedFields = {};
  if (typeof data.isActive === 'boolean') allowedFields.isActive = data.isActive;
  if (typeof data.featured === 'boolean') allowedFields.featured = data.featured;
  if (data.order !== undefined && data.order !== '') allowedFields.order = Number(data.order);

  if (Object.keys(allowedFields).length === 0) {
    throw new ApiError(400, 'No valid fields provided for quick update');
  }

  const item = await Gallery.findByIdAndUpdate(id, { $set: allowedFields }, { new: true });
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
};

export const deleteGalleryItemService = async (id) => {
  const item = await Gallery.findByIdAndDelete(id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
};

export const reorderGalleryItemsService = async (items) => {
  if (!Array.isArray(items)) throw new ApiError(400, 'Items must be an array');
  if (items.length === 0) return await Gallery.find().sort({ order: 1, createdAt: -1 });

  const bulkOps = items.map((item, idx) => ({
    updateOne: {
      filter: { _id: item._id },
      update: { $set: { order: Number(item.order ?? idx + 1) } },
    },
  }));
  await Gallery.bulkWrite(bulkOps);
  return await Gallery.find().sort({ order: 1, createdAt: -1 });
};

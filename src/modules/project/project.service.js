import slugify from 'slugify';
import { Project } from './project.model.js';
import { ApiError } from '../../utils/ApiError.js';

export const getProjectsService = async ({
  featured,
  category,
  status,
  isActive,
  search,
  sortBy = 'order',
  sortOrder = 'asc',
  page = 1,
  limit = 10,
  all,
}) => {
  const query = {};
  if (all !== 'true') {
    query.isActive = true;
  } else if (isActive !== undefined && isActive !== '' && isActive !== 'all') {
    query.isActive = isActive === 'true';
  }

  if (featured !== undefined && featured !== '' && featured !== 'all') {
    query.featured = featured === 'true';
  }
  if (status && status !== 'all') {
    query.status = status;
  }
  if (category && category !== 'All') {
    query.category = new RegExp(category, 'i');
  }
  if (search) {
    query.$or = [
      { title: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { techStack: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const sortDirection = sortOrder === 'desc' ? -1 : 1;
  const sort = { [sortBy]: sortDirection };
  if (sortBy !== '_id') sort.createdAt = -1;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Project.countDocuments(query);
  const projects = await Project.find(query)
    .sort(sort)
    .skip(skip)
    .limit(Number(limit));

  return {
    projects,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    },
  };
};

export const getProjectBySlugService = async (slug) => {
  const project = await Project.findOne({ slug, isActive: true });
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
};

export const getRelatedProjectsService = async (slug) => {
  const current = await Project.findOne({ slug, isActive: true });
  if (!current) return [];

  const related = await Project.find({
    slug: { $ne: slug },
    isActive: true,
    $or: [{ category: current.category }, { techStack: { $in: current.techStack } }],
  })
    .sort({ order: 1, createdAt: -1 })
    .limit(3);

  if (related.length === 0) {
    return await Project.find({ slug: { $ne: slug }, isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .limit(3);
  }

  return related;
};

export const createProjectService = async (data) => {
  const { title, slug } = data;
  const projectSlug = slug
    ? slugify(slug, { lower: true, strict: true })
    : slugify(title, { lower: true, strict: true }) + '-' + Math.floor(1000 + Math.random() * 9000);

  const existingProject = await Project.findOne({ slug: projectSlug });
  if (existingProject) throw new ApiError(400, 'Project slug already exists');

  let nextOrder = data.order;
  if (nextOrder === undefined || nextOrder === null || nextOrder === '') {
    const highest = await Project.findOne().sort({ order: -1 }).select('order').lean();
    nextOrder = highest && typeof highest.order === 'number' ? highest.order + 1 : 1;
  }

  return await Project.create({
    ...data,
    order: Number(nextOrder),
    slug: projectSlug,
  });
};

export const updateProjectService = async (id, data) => {
  const { slug } = data;
  const updateData = { ...data };

  if (slug) {
    updateData.slug = slugify(slug, { lower: true, strict: true });
    const existing = await Project.findOne({ slug: updateData.slug, _id: { $ne: id } });
    if (existing) throw new ApiError(400, 'Slug already taken');
  }

  if (updateData.order !== undefined && updateData.order !== '') {
    updateData.order = Number(updateData.order);
  }

  const project = await Project.findByIdAndUpdate(id, { $set: updateData }, { new: true });
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
};

export const quickUpdateProjectService = async (id, data) => {
  const allowedFields = {};
  if (typeof data.isActive === 'boolean') allowedFields.isActive = data.isActive;
  if (typeof data.featured === 'boolean') allowedFields.featured = data.featured;
  if (data.status === 'ongoing' || data.status === 'completed') allowedFields.status = data.status;
  if (data.order !== undefined && data.order !== '') allowedFields.order = Number(data.order);

  if (Object.keys(allowedFields).length === 0) {
    throw new ApiError(400, 'No valid fields provided for quick update');
  }

  const project = await Project.findByIdAndUpdate(id, { $set: allowedFields }, { new: true });
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
};

export const deleteProjectService = async (id) => {
  const project = await Project.findByIdAndDelete(id);
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
};

export const reorderProjectsService = async (items) => {
  if (!Array.isArray(items)) throw new ApiError(400, 'Items must be an array');
  if (items.length === 0) return await Project.find().sort({ order: 1, createdAt: -1 });

  const bulkOps = items.map((item, idx) => ({
    updateOne: {
      filter: { _id: item._id },
      update: { $set: { order: Number(item.order ?? idx + 1) } },
    },
  }));
  await Project.bulkWrite(bulkOps);
  return await Project.find().sort({ order: 1, createdAt: -1 });
};

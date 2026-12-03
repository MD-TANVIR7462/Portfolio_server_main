import crypto from 'node:crypto';
import { ENV } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

/**
 * Ensures Cloudinary environment variables are configured.
 */
const assertCloudinaryConfig = () => {
  if (!ENV.CLOUDINARY_CLOUD_NAME || !ENV.CLOUDINARY_API_KEY || !ENV.CLOUDINARY_API_SECRET) {
    throw new ApiError(500, 'Cloudinary credentials are not configured on the server.');
  }
};

/**
 * Sanitizes a folder path so only safe characters are passed to Cloudinary.
 */
const sanitizeFolder = (folder) => {
  const cleaned = String(folder || 'portfolio')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/^\/+|\/+$/g, '');
  return cleaned || 'portfolio';
};

/**
 * Generates a Cloudinary SHA-1 signature for upload parameters.
 */
const signUploadParams = (params) => {
  const sortedKeys = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== '')
    .sort();

  const serialized = sortedKeys.map((key) => `${key}=${params[key]}`).join('&');
  return crypto
    .createHash('sha1')
    .update(`${serialized}${ENV.CLOUDINARY_API_SECRET}`)
    .digest('hex');
};

/**
 * Generates signed upload credentials for direct browser-to-Cloudinary upload.
 */
export const getUploadSignatureService = ({ folder = 'portfolio' } = {}) => {
  assertCloudinaryConfig();

  const timestamp = Math.round(Date.now() / 1000);
  const safeFolder = sanitizeFolder(folder);
  const params = {
    folder: safeFolder,
    timestamp,
  };

  const signature = signUploadParams(params);

  return {
    signature,
    timestamp,
    folder: safeFolder,
    cloudName: ENV.CLOUDINARY_CLOUD_NAME,
    apiKey: ENV.CLOUDINARY_API_KEY,
  };
};

/**
 * Uploads a base64 data URI or remote URL to Cloudinary from the backend.
 */
export const uploadImageService = async ({ file, folder = 'portfolio' }) => {
  assertCloudinaryConfig();

  if (!file || typeof file !== 'string') {
    throw new ApiError(400, 'Image payload is required.');
  }

  const { signature, timestamp, folder: safeFolder, cloudName, apiKey } =
    getUploadSignatureService({ folder });

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', safeFolder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok || result?.error) {
    throw new ApiError(
      response.status || 500,
      result?.error?.message || 'Failed to upload image to Cloudinary.'
    );
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
};

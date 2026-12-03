import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getUploadSignatureService, uploadImageService } from './upload.service.js';

export const getUploadSignature = asyncHandler(async (req, res) => {
  const signatureData = getUploadSignatureService({
    folder: req.body?.folder || req.query?.folder || 'portfolio',
  });

  return res
    .status(200)
    .json(new ApiResponse(200, signatureData, 'Upload signature generated successfully'));
});

export const uploadImage = asyncHandler(async (req, res) => {
  const result = await uploadImageService({
    file: req.body?.file || req.body?.image,
    folder: req.body?.folder || 'portfolio',
  });

  return res
    .status(201)
    .json(new ApiResponse(201, result, 'Image uploaded to Cloudinary successfully'));
});

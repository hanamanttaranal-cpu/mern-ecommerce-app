// backend/utils/file.js
//
// Previously this deleted a file from the local "uploads/" folder.
// Now it deletes the image from Cloudinary using its public_id.
//
// Cloudinary public_id for images uploaded via multer-storage-cloudinary
// looks like:  mern-ecommerce/image-filename
// It is stored in product.image as the full URL, so we extract the public_id
// from the URL before calling destroy().

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Delete an image from Cloudinary.
 * @param {string} imageUrl - The full Cloudinary URL stored in the DB,
 *   e.g. "https://res.cloudinary.com/mycloud/image/upload/v123/mern-ecommerce/image-photo.jpg"
 *   OR a plain public_id like "mern-ecommerce/image-photo"
 */
export const deleteFile = async (imageUrl) => {
  if (!imageUrl) return;

  try {
    let publicId;

    if (imageUrl.startsWith('https://res.cloudinary.com')) {
      // Extract public_id from URL:
      // URL pattern: .../upload/v<version>/<public_id>.<ext>
      const parts = imageUrl.split('/upload/');
      if (parts.length < 2) return;
      const afterUpload = parts[1];                          // "v123/mern-ecommerce/photo.jpg"
      const withoutVersion = afterUpload.replace(/^v\d+\//, ''); // "mern-ecommerce/photo.jpg"
      publicId = withoutVersion.replace(/\.[^/.]+$/, '');    // "mern-ecommerce/photo"
    } else {
      // Already a public_id
      publicId = imageUrl;
    }

    const result = await cloudinary.uploader.destroy(publicId);
    console.log(`Cloudinary delete [${publicId}]:`, result.result);
  } catch (error) {
    console.error('Cloudinary deleteFile error:', error.message);
  }
};

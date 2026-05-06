const { createPresignedPost } = require("@aws-sdk/s3-presigned-post");
const s3Client = require("../clients/s3");

async function generateUploadUrl(bucket, key) {
  const maxSize = 5 * 1024 * 1024; // 5MB

  const { url, fields } = await createPresignedPost(s3Client, {
    Bucket: bucket,
    Key: key,
    Conditions: [["content-length-range", 0, maxSize]],
    Expires: 60, // seconds
  });

  return { url, fields };
}

module.exports = { generateUploadUrl };

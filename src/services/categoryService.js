const { getDbPool } = require("../clients/db");
const fs = require("fs/promises");
const path = require("path");
const apiError = require("../utils/apiError");
const { generateUploadUrl } = require("../utils/s3Upload");
const config = require("../utils/config");
const crypto = require("crypto");
const {
  HeadObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const s3Client = require("../clients/s3");

async function getAllCategories() {
  const db = await getDbPool();

  const [rows] = await db.execute("SELECT * FROM category");
  return rows;
}

async function getCategoryById(id) {
  const db = await getDbPool();

  const [rows] = await db.execute("SELECT * FROM category WHERE id = ?", [id]);
  return rows;
}

async function addCategory(categoryInfo) {
  const db = await getDbPool();

  const imageKey = crypto.randomUUID();
  const keys = Object.keys(categoryInfo).concat("image");
  const values = Object.values(categoryInfo).concat(imageKey);

  try {
    const [result] = await db.execute(
      `INSERT INTO category (${keys.join(", ")})
      VALUES (${keys.map((k) => "?").join(", ")})`,
      values,
    );

    const id = result.insertId;
    const fullKey = `category/${id}/${imageKey}`;
    const { url, fields } = await generateUploadUrl(config.aws.bucket, fullKey);

    return { id, s3: { key: fullKey, url, fields } };
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      if (err.sqlMessage.includes("category.unique_category_name")) {
        throw apiError(409, "Category with this name already exists");
      }
    }

    throw err;
  }
}

async function confirmImageUploadS3(id) {
  const db = await getDbPool();

  const [rows] = await db.execute("SELECT * FROM category WHERE id = ?", [id]);

  if (rows.length === 0) {
    throw apiError(404, "Category not found");
  }

  if (rows[0].status === "ready") {
    return 0;
  }

  const fullKey = `category/${id}/${rows[0].image}`;

  let metadata;
  try {
    const command = new HeadObjectCommand({
      Bucket: config.aws.bucket,
      Key: fullKey,
    });
    metadata = await s3Client.send(command);
  } catch (err) {
    throw apiError(400, "Image not uploaded yet");
  }

  if (metadata.ContentLength > 5 * 1024 * 1024) {
    throw apiError(400, "File too large");
  }

  // if (!config.app.sopported_image_formats.includes(metadata.ContentType)) {
  //   throw apiError(400, "Invalid image format");
  // }

  const [result] = await db.execute(
    `UPDATE category SET status="ready" WHERE id = ?`,
    [id],
  );

  if (result.affectedRows === 0) {
    throw apiError();
  }
  return result.affectedRows;
}

async function deleteCategory(id) {
  const db = await getDbPool();

  const [rows] = await db.execute(`SELECT * FROM category WHERE id = ?`, [id]);

  if (rows.length === 0) {
    throw apiError(404, "Category not found");
  }

  const fullKey = `category/${id}/${rows[0].image}`;

  const [result] = await db.execute(
    `DELETE FROM category
    WHERE id = ?`,
    [id],
  );

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: config.aws.bucket,
      Key: fullKey,
    }),
  );

  return result.affectedRows;
}

async function updateCategory(id, category) {
  const db = await getDbPool();

  const fields = Object.keys(category);
  const values = Object.values(category);

  const querySubstring = fields.map((field) => `${field} = ?`).join(", ");

  const [result] = await db.execute(
    `UPDATE category
    SET ${querySubstring}
    WHERE id = ?`,
    [...values, id],
  );
  return result.affectedRows;
}

module.exports = {
  getAllCategories,
  getCategoryById,
  addCategory,
  confirmImageUploadS3,
  deleteCategory,
  // updateCategory,
};

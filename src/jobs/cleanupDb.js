const logger = require("../utils/logger");
const { getDbPool } = require("../clients/db");

module.exports = async function cleanupDb() {
  const db = await getDbPool();

  const [products] = await db.execute(
    `DELETE FROM product
    WHERE status = "pending_image_upload"
    AND updated_at < NOW() - INTERVAL 1 HOUR`,
  );

  logger.info(`Deleted ${products.affectedRows} invalid products`);

  const [categories] = await db.execute(
    `DELETE FROM category
    WHERE status = "pending_image_upload"
    AND updated_at < NOW() - INTERVAL 1 HOUR`,
  );

  logger.info(`Deleted ${categories.affectedRows} invalid categories`);
};

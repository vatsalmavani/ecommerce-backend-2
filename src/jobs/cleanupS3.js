const config = require("../utils/config");
const s3 = require("../clients/s3");
const { getDbPool } = require("../clients/db");
const logger = require("../utils/logger");

const {
  ListObjectsV2Command,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

async function cleanupS3() {
  const db = await getDbPool();
  let continuationToken = undefined;

  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: config.aws.bucket,
        ContinuationToken: continuationToken,
      }),
    );

    for (const obj of res.Contents || []) {
      const fullKey = obj.Key;
      const [table, id, key] = fullKey.split("/");

      if (!table || !id || !key) {
        logger.error("Invalid object key:", fullKey);

        await s3.send(
          new DeleteObjectCommand({
            Bucket: config.aws.bucket,
            Key: fullKey,
          }),
        );

        logger.info("Deleted invalid object. Key:", fullKey);
        continue;
      }

      if (!["category", "product", "review"].includes(table)) {
        logger.error("No such table:", table);
        continue;
      }

      // TODO performance issue: DB round trip inside a loop
      // solution approach: make a single/few DB queries, store info in memory, calculate
      const [rows] = await db.execute(`SELECT * FROM ${table} WHERE id = ?`, [
        id,
      ]);

      function shouldDeleteS3Object(rows) {
        if (rows.length === 0) return true;

        const row = rows[0];
        const uat = new Date(row.updated_at);
        const cutoff = new Date(Date.now() - 60 * 60 * 1000); // 1 hour
        if (uat <= cutoff && row.status === "pending_image_upload") return true;

        if (row.image !== key) return true;
        return false;
      }

      if (shouldDeleteS3Object(rows)) {
        try {
          await s3.send(
            new DeleteObjectCommand({
              Bucket: config.aws.bucket,
              Key: fullKey,
            }),
          );

          logger.info("Deleted s3 object:", fullKey);
        } catch (err) {
          logger.error("Failed to delete s3 object:", fullKey, err);
        }
      }
    }

    continuationToken = res.NextContinuationToken;
  } while (continuationToken);
}

module.exports = cleanupS3;

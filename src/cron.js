const cron = require("node-cron");
const cleanupDb = require("./jobs/cleanupDb");
const cleanupS3 = require("./jobs/cleanupS3");
const logger = require("./utils/logger");

// mutex locks for single process execution
let runningDbCleanup = false;
let runningS3Cleanup = false;

cron.schedule("0 */1 * * *", async () => {
  if (runningDbCleanup) return;

  runningDbCleanup = true;
  logger.info("DB cleanup started...");

  try {
    await cleanupDb();
  } catch (err) {
    logger.error(err);
  } finally {
    runningDbCleanup = false;
  }
});

cron.schedule("0 */1 * * *", async () => {
  if (runningS3Cleanup) return;

  runningS3Cleanup = true;
  logger.info("S3 cleanup started...");

  try {
    await cleanupS3();
  } catch (err) {
    logger.error(err);
  } finally {
    runningS3Cleanup = false;
  }
});

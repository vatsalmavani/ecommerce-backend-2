const { createClient } = require("redis");
const logger = require("../utils/logger");

let client;

async function initRedis() {
  if (!client) {
    client = createClient();

    client.on("error", (err) => {
      logger.error("Redis error", err);
    });

    try {
      await client.connect();
      logger.info("Redis client connected");
    } catch (err) {
      logger.error("Couldn't connect to redis client\n", err);
      throw err;
    }
  }
  return client;
}

async function getRedisClient() {
  if (!client) await initRedis();
  return client;
}

module.exports = {
  initRedis,
  getRedisClient,
};

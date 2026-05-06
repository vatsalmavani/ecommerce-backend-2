const { S3Client } = require("@aws-sdk/client-s3");
const config = require("../utils/config");

const s3Client = new S3Client({
  region: config.aws.region,
  credentials: {
    accessKeyId: config.aws.access_key,
    secretAccessKey: config.aws.secret,
  },
});

module.exports = s3Client;

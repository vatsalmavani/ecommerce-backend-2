const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const crypto = require("crypto");

async function run() {
  // 1. Login
  const loginRes = await axios.post("http://localhost:3001/auth/login", {
    username: "admin1",
    password: "12345678",
  });

  const token = loginRes.data.data.accessToken;

  // 2. Create category
  const postRes = await axios.post(
    "http://localhost:3001/category",
    {
      name: crypto.randomBytes(16).toString("hex"),
      description: "description of this category",
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  const { id, s3 } = postRes.data.data;

  console.log("Upload URL:", s3.url);
  console.log("Key:", s3.key);

  // 3. Upload to S3
  const formData = new FormData();

  for (const [k, v] of Object.entries(s3.fields)) {
    formData.append(k, v);
  }

  // important: must be "file"
  formData.append(
    "file",
    fs.createReadStream("./tests/fixtures/file_example_PNG_500kB.png"),
  );

  const s3Res = await axios.post(s3.url, formData, {
    headers: formData.getHeaders(),
    maxBodyLength: Infinity,
  });

  // 4. Confirm upload
  const confirmRes = await axios.post(
    `http://localhost:3001/category/${id}/confirm-image-upload`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  console.log("Confirm response:", confirmRes.data);

  // 5. Delete product
  const delRes = await axios.delete(`http://localhost:3001/category/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  console.log("Delete response:", delRes.status);
}

run().catch(console.error);

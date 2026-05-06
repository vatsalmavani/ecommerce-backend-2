const request = require("supertest");
const app = require("../src/app");
const path = require("path");
const axios = require("axios");

describe("GET /category/all", () => {
  it("should get all categories", async () => {
    const res = await request(app).get("/category/all");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(1);

    expect(res.body.data[0]).toMatchObject({
      name: "category1",
      description: "category one description",
      image: "file_example_PNG_500kB.png",
    });
  });
});

describe("GET /category/:id", () => {
  describe("given database has an entry related to id", () => {
    it("should return category with the provided id", async () => {
      const res = await request(app).get("/category/1");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        name: "category1",
        description: "category one description",
        image: "file_example_PNG_500kB.png",
      });
    });
  });

  describe("given there is no related entry to id in database", () => {
    it("should return 404 error", async () => {
      const res = await request(app).get("/category/2");

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });
  });
});

describe("POST /category", () => {
  describe("given that a customer makes this request", () => {
    it("should deny addition of new category", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "customer1", password: "customer1" });

      const res = await request(app)
        .post("/category")
        .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`)
        .send({ name: "category2", description: "category two description" });

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });
  });
});

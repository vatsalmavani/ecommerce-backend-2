const request = require("supertest");
const app = require("../src/app");

describe("DELETE /customer", () => {
  describe("given an admin made this request", () => {
    it("should remove the respective user and customer information", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "admin1", password: "admin1" });

      const res = await request(app)
        .delete("/customer/1")
        .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`);

      expect(res.statusCode).toBe(204);
    });
  });

  describe("given some other customer made this request", () => {
    it("should not allow the deletion", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "customer2", password: "customer2" });

      const res = await request(app)
        .delete("/customer/1")
        .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe("given the customer themselves made this request", () => {
    it("should remove the respective user and customer information", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "customer1", password: "customer1" });

      const res = await request(app)
        .delete("/customer/1")
        .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`);

      expect(res.statusCode).toBe(204);
    });
  });
});

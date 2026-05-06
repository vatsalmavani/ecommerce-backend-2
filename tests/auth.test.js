const request = require("supertest");
const app = require("../src/app");

describe("POST /login", () => {
  describe("given user credentials are correct", () => {
    it("should log the user in", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ username: "admin1", password: "admin1" });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeUndefined();

      const cookies = res.headers["set-cookie"];
      const authCookie = cookies.find((c) => c.startsWith("refreshToken="));

      expect(authCookie).toBeDefined();
      expect(authCookie).toContain("HttpOnly");
      expect(authCookie).toContain("SameSite=Strict");
      if (process.env.NODE_ENV === "production") {
        expect(authCookie).toContain("Secure");
      }
    });
  });

  describe("given user credentials are incorrect", () => {
    it("should not log the user in", async () => {
      const wrongUsernameRes = await request(app)
        .post("/auth/login")
        .send({ username: "john", password: "doe" });

      const wrongPasswordRes = await request(app)
        .post("/auth/login")
        .send({ username: "admin1", password: "not admin" });

      expect(wrongUsernameRes.statusCode).toBe(401);
      expect(wrongUsernameRes.body.success).toBe(false);
      expect(wrongUsernameRes.body.message).toBeDefined();

      expect(wrongPasswordRes.statusCode).toBe(401);
      expect(wrongPasswordRes.body.success).toBe(false);
      expect(wrongPasswordRes.body.message).toBeDefined();
    });
  });
});

describe("POST /signup-customer", () => {
  describe("given correct info", () => {
    it("signs up a customer", async () => {
      const res = await request(app).post("/auth/signup-customer").send({
        username: "customer999",
        password: "customer999",
        confirm_password: "customer999",
        first_name: "Customer",
        last_name: "Nine Ninty Nine",
        email: "customer999@example.com",
        mobile: "+919876543999",
        address: "21 Jane Street, Netherlands",
        pin: "530845",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeUndefined();

      const cookies = res.headers["set-cookie"];
      const authCookie = cookies.find((c) => c.startsWith("refreshToken="));

      expect(authCookie).toBeDefined();
      expect(authCookie).toContain("HttpOnly");
      expect(authCookie).toContain("SameSite=Strict");
      if (process.env.NODE_ENV === "production") {
        expect(authCookie).toContain("Secure");
      }
    });
  });
});

describe("POST /refresh", () => {
  describe("given no refresh token", () => {
    it("should reject the request", async () => {
      const res = await request(app).post("/auth/refresh");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });
  });

  describe("given malformed refresh token", () => {
    it("should reject the request", async () => {
      const res = await request(app)
        .post("/auth/refresh")
        .set("Cookie", "abc123");

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });
  });

  describe("given correct refresh token", () => {
    it("should return new access and refresh tokens", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "customer1", password: "customer1" });

      const loginCookies = loginRes.headers["set-cookie"];
      const refreshCookie = loginCookies.find((c) =>
        c.startsWith("refreshToken="),
      );

      expect(refreshCookie).toBeDefined();

      const refreshRes = await request(app)
        .post("/auth/refresh")
        .set("Cookie", refreshCookie);

      expect(refreshRes.statusCode).toBe(200);
      expect(refreshRes.body.success).toBe(true);
      expect(refreshRes.body.data.accessToken).toBeDefined();
      expect(refreshRes.body.data.refreshToken).toBeUndefined();

      const cookies = refreshRes.headers["set-cookie"];
      const authCookie = cookies.find((c) => c.startsWith("refreshToken="));

      expect(authCookie).toBeDefined();
      expect(authCookie).toContain("HttpOnly");
      expect(authCookie).toContain("SameSite=Strict");
      if (process.env.NODE_ENV === "production") {
        expect(authCookie).toContain("Secure");
      }
    });
  });

  describe("given old refresh token", () => {
    it("should detect refresh token reuse", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ username: "customer1", password: "customer1" });

      const loginCookies = loginRes.headers["set-cookie"];
      const refreshCookie1 = loginCookies.find((c) =>
        c.startsWith("refreshToken="),
      );

      expect(refreshCookie1).toBeDefined();

      const refreshRes1 = await request(app)
        .post("/auth/refresh")
        .set("Cookie", refreshCookie1);

      const refreshCookies = refreshRes1.headers["set-cookie"];
      const refreshCookie2 = refreshCookies.find((c) =>
        c.startsWith("refreshToken="),
      );

      expect(refreshCookie2).toBeDefined();

      const refreshRes2 = await request(app)
        .post("/auth/refresh")
        .set("Cookie", refreshCookie1);

      expect(refreshRes2.statusCode).toBe(403);
      expect(refreshRes2.body.success).toBe(false);
      expect(refreshRes2.body.message).toBeDefined();
    });
  });
});

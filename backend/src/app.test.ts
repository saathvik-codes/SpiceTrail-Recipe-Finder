import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app";
import { connectDb, disconnectDb, resetDbForTests } from "./config/db";

const app = createApp();

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret-that-is-at-least-thirty-two-characters";
  await connectDb("postgresql://test:test@localhost/test");
});

beforeEach(async () => {
  await resetDbForTests();
});

afterAll(async () => {
  await disconnectDb();
});

async function registerAgent() {
  return request.agent(app).post("/api/v1/auth/register").send({
    name: "Test Builder",
    email: "builder@example.com",
    password: "correct-horse-battery-staple",
  });
}

describe("SpiceTrail API", () => {
  it("reports health without exposing framework headers", async () => {
    const response = await request(app).get("/health").expect(200);
    expect(response.body).toEqual({ status: "ok", service: "spicetrail-api" });
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("validates registration and normalizes email", async () => {
    await request(app).post("/api/v1/auth/register").send({
      name: "A",
      email: "invalid",
      password: "short",
    }).expect(400);

    const response = await request(app).post("/api/v1/auth/register").send({
      name: "Test Builder",
      email: " Builder@Example.COM ",
      password: "correct-horse-battery-staple",
    }).expect(201);

    expect(response.body.user.email).toBe("builder@example.com");
    expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(response.body.token).toBeUndefined();
  });

  it("supports cookie sessions and user-scoped favorite lifecycle", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Test Builder",
      email: "builder@example.com",
      password: "correct-horse-battery-staple",
    }).expect(201);

    await agent.get("/api/v1/auth/me").expect(200);
    const profile = await agent.patch("/api/v1/auth/profile").send({ name: "Updated Builder" }).expect(200);
    expect(profile.body.user.name).toBe("Updated Builder");
    await agent.put("/api/v1/auth/password").send({
      currentPassword: "correct-horse-battery-staple",
      newPassword: "even-better-correct-horse-battery-staple",
    }).expect(204);
    await agent.post("/api/v1/auth/login").send({
      email: "builder@example.com",
      password: "even-better-correct-horse-battery-staple",
    }).expect(200);
    const registrationOptions = await agent.post("/api/v1/auth/passkeys/register/options").expect(200);
    expect(registrationOptions.body.challengeId).toBeTypeOf("string");
    expect(registrationOptions.body.options.rp.id).toBe("localhost");
    const loginOptions = await request(app).post("/api/v1/auth/passkeys/login/options").expect(200);
    expect(loginOptions.body.options.userVerification).toBe("required");
    await agent.post("/api/v1/favorites").send({
      mealId: "52772",
      mealName: "Teriyaki Chicken",
      mealThumb: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    }).expect(201);
    await agent.post("/api/v1/favorites").send({
      mealId: "52772",
      mealName: "Teriyaki Chicken",
      mealThumb: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    }).expect(409);

    const favorites = await agent.get("/api/v1/favorites").expect(200);
    expect(favorites.body).toHaveLength(1);
    await agent.delete("/api/v1/favorites/52772").expect(204);
    await agent.delete("/api/v1/favorites/52772").expect(404);
  });

  it("rejects unauthenticated access and invalid image URLs", async () => {
    await request(app).get("/api/v1/favorites").expect(401);
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Test Builder",
      email: "builder@example.com",
      password: "correct-horse-battery-staple",
    }).expect(201);
    await agent.post("/api/v1/favorites").send({
      mealId: "1",
      mealName: "Unsafe",
      mealThumb: "javascript:alert(1)",
    }).expect(400);
  });

  it("returns a bounded client error for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json")
      .send("{not-json")
      .expect(400);
    expect(response.body).toEqual({ message: "Invalid request" });
  });

  it("rejects cross-site state changes and prevents auth caching", async () => {
    const loginResponse = await request(app).post("/api/v1/auth/login").send({
      email: "missing@example.com",
      password: "correct-horse-battery-staple",
    }).expect(401);
    expect(loginResponse.headers["cache-control"]).toBe("no-store");

    process.env.NODE_ENV = "development";
    await request(app)
      .post("/api/v1/auth/login")
      .set("Origin", "https://attacker.example")
      .send({ email: "missing@example.com", password: "correct-horse-battery-staple" })
      .expect(403);
    process.env.NODE_ENV = "test";
  });

  it("supports a user-scoped weekly meal plan with slot replacement", async () => {
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/register").send({
      name: "Meal Planner",
      email: "planner@example.com",
      password: "correct-horse-battery-staple",
    }).expect(201);

    const meal = {
      date: "2026-07-27",
      slot: "dinner",
      mealId: "52772",
      mealName: "Teriyaki Chicken",
      mealThumb: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
    };
    await agent.put("/api/v1/meal-plan").send(meal).expect(200);
    await agent.put("/api/v1/meal-plan").send({ ...meal, mealId: "52844", mealName: "Lasagne" }).expect(200);

    const plan = await agent.get("/api/v1/meal-plan?from=2026-07-27&to=2026-08-02").expect(200);
    expect(plan.body).toHaveLength(1);
    expect(plan.body[0].mealName).toBe("Lasagne");

    await agent.delete("/api/v1/meal-plan/2026-07-27/dinner").expect(204);
    await request(app).get("/api/v1/meal-plan?from=2026-07-27&to=2026-08-02").expect(401);
  });
});

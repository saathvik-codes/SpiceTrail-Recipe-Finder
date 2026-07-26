import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app";
import { connectDb } from "./config/db";

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret-that-is-at-least-thirty-two-characters";
  mongo = await MongoMemoryServer.create();
  await connectDb(mongo.getUri());
});

beforeEach(async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})),
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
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
});

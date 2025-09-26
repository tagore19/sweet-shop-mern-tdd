const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
let app;
let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  process.env.MONGO_URL = uri;
  // require test-app AFTER setting MONGO_URL
  app = require("../test-app");
  // wait for mongoose connection
  await mongoose.connect(uri);
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});
describe("Sweets API (integration)", () => {
  let created;
  test("POST /api/v1/sweets -> create sweet", async () => {
    const res = await request(app)
      .post("/api/v1/sweets")
      .send({ name: "Ladoo", category: "mithai", price: 20, quantity: 10 });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("_id");
    expect(res.body.name).toBe("Ladoo");
    created = res.body;
  });
  test("GET /api/v1/sweets -> list contains created", async () => {
    const res = await request(app).get("/api/v1/sweets");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some(s => s._id === created._id)).toBe(true);
  });
  test("POST /api/v1/sweets/:id/purchase with insufficient stock -> 400", async () => {
    const res = await request(app).post(`/api/v1/sweets/${created._id}/purchase`).send({ quantity: 999 });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
  test("POST /api/v1/sweets/:id/purchase reduces stock", async () => {
    const res = await request(app).post(`/api/v1/sweets/${created._id}/purchase`).send({ quantity: 2 });
    expect(res.statusCode).toBe(200);
    expect(res.body.quantity).toBe(8);
  });
});

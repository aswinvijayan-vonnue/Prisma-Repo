import request from "supertest";
import app from "../app.js";

describe("Testing user database endpoint in different edge cases", () => {
  test("Testing entering user into the database in happy case", async () => {
    const data = { name: "Aromal", email: "aromal@gmail.com" };
    const res = await request(app).post("/user").send(data);
    expect(res.status).toBe(201);
  });
  test("Testing by adding same user twice checking unique email constraint working or not", async () => {
    const data = { name: "Aromal", email: "aromal@gmail.com" };
    const res = await request(app).post("/user").send(data);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
  test("Testing by passing invalid email-checking validation failed", async () => {
    const data = { name: "Akshay", email: "aksh" };
    const res = await request(app).post("/user").send(data);
    expect(res.status).toBe(422);
  });
});

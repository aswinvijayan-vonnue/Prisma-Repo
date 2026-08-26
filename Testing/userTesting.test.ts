import request from "supertest";
import app from "../app.js";

describe("Testing user database endpoint in different edge cases", () => {
  test("Testing entering user into the database in happy case", async () => {
    const data = {
      name: "Aromal",
      password: "Aromal@123",
      email: "aromal@gmail.com",
    };
    const res = await request(app).post("/api/user/register").send(data);
    expect(res.status).toBe(201);
    console.log("Happy utestingg..", res.body);
  });
  test("Testing by adding same user twice checking unique email constraint working or not", async () => {
    const data = {
      name: "Aromal",
      password: "Aromal@123",
      email: "aromal@gmail.com",
    };
    const res = await request(app).post("/api/user/register").send(data);
    console.log("utestinggg", res.body);
    expect(res.body.success).toBeFalsy;
  });
  test("Testing by passing invalid email-checking validation failed", async () => {
    const data = { name: "Akshay", password: "Akshay123@563", email: "aksh" };
    const res = await request(app).post("/api/user/register").send(data);
    expect(res.body.success).toBeFalsy();
  });
});

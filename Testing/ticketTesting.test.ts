import request from "supertest";
import app from "../app.js";
import { ZodError } from "zod";

async function login(email: string, password: string) {
  const response = await request(app)
    .post("/api/user/login")
    .send({ email, password });
  return response.body.data.token;
}
let userToken: string;
let adminToken: string;
let agentToken: string;
beforeEach(async () => {
  adminToken = await login("selna234@gmail.com", "Selna@123");
  userToken = await login("minu234@gmail.com", "Minu@123");
  agentToken = await login("agent@gmail.com", "Agent@123");
});
describe("Testing tickets database post method in different edge cases", () => {
  test("Testing post ticket database in successfull case", async () => {
    const data = {
      title: "Server not responding",
      description: "Server loading infinitely but not responding",
      priority: "HIGH",
      status: "PENDING",
    };
    const res = await request(app)
      .post("/ticket")
      .set("Authorization", `Bearer ${userToken}`)
      .send(data);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("success");
  });
  test("Testing post ticket database in failure case when given invalid status or invalid priority", async () => {
    const data = {
      title: "Server not responding",
      description: "Server loading infinitely but not responding",
      priority: "loss",
      status: "PENDING",
    };
    const res = await request(app)
      .post("/ticket")
      .set("Authorization", `Bearer ${userToken}`)
      .send(data);
    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBeFalsy();
  });
});

describe("Testing get methods in different edge cases", () => {
  test("Testing get all method", async () => {
    const res = await request(app)
      .get("/ticket")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("data");
  });
  test("Testing getting a specific ticket by giving passing an id in success case", async () => {
    const res = await request(app)
      .get("/ticket/4")
      .set("Authorization", `Bearer ${userToken}`);
    console.log("testinggg", res.body);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(4);
  });
  test("Testing getting a specific ticket raised by another user", async () => {
    const res = await request(app)
      .get("/ticket/1")
      .set("Authorization", `Bearer ${userToken}`);
    console.log("testinggg", res.body);
    expect(res.statusCode).toBe(403);
  });
  test("Testing getting a specific ticket by giving passing an id in success case but unauthorized", async () => {
    const res = await request(app).get("/ticket/1");
    expect(res.statusCode).toBe(401);
  });
  test("Testing getting a specific ticket by giving invalid id", async () => {
    const res = await request(app)
      .get("/ticket/10")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBeFalsy();
  });
  test("Testing getting all tickets by passing a valid status", async () => {
    const res = await request(app)
      .get("/ticket")
      .set("Authorization", `Bearer ${userToken}`)
      .query({ status: "COMPLETED" });
    expect(res.body).toHaveProperty("data");
    expect(res.body).toHaveProperty("total");
    expect(res.body.data.length).toBe(0);
    expect(res.body.total).toBe(0);
  });
  test("Testing getting all tickets by passing an invalid status", async () => {
    const res = await request(app)
      .get("/ticket")
      .set("Authorization", `Bearer ${userToken}`)
      .query({ status: "unknown" });
    expect(res.status).toBe(400);
  });
});

describe("Testing  delete methods in different edge cases", () => {
  test("Testing delete method in successfull case", async () => {
    const res = await request(app)
      .delete("/ticket/2")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(202);
    expect(res.body).toHaveProperty("success");
    expect(res.body.success).toBeTruthy();
  });
  test("Testing delete method trying to make by agent", async () => {
    const res = await request(app)
      .delete("/ticket/2")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBeFalsy();
  });
  test("Testing delete method in failure case", async () => {
    const res = await request(app)
      .delete("/ticket/2")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("success");
    expect(res.body.success).toBeFalsy();
  });
});

describe("Testing all PATCH method in different edge cases", () => {
  test("Updating status in successfull case", async () => {
    const res = await request(app)
      .patch("/ticket/1")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "COMPLETED" });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBeTruthy();
  });
  test("updating status of invalid id", async () => {
    const res = await request(app)
      .patch("/ticket/30")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "PENDING" });
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBeFalsy();
  });
  test("updating status with invalid status value", async () => {
    const res = await request(app)
      .patch("/ticket/3")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "unknown" });
    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBeFalsy();
  });
  test("updating assignee in valid case", async () => {
    const res = await request(app)
      .patch("/ticket/3")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignee: 1 });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("success");
  });
  test("updating assignee in invalid reference id", async () => {
    const res = await request(app)
      .patch("/ticket/3")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ assignee: 40 });
    expect(res.statusCode).toBe(412);
    expect(res.body.success).toBeFalsy();
  });
  test("updating assignee by a customer", async () => {
    const res = await request(app)
      .patch("/ticket/3")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ assignee: 2 });
    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBeFalsy();
  });
});

describe("Testing validation validate function", () => {
  test("Testing ticket validation in success case", async () => {
    const { validateTicket } = await import("../Services/ticketServices.js");
    const data = {
      title: "Hello",
      description: "haaaii",
      priority: "High",
      status: "Pending",
    };
    expect(validateTicket.parse(data)).toBeTruthy();
  });
  test("Testing validation in invalid case", async () => {
    const { validateTicket } = await import("../Services/ticketServices.js");
    expect(() => validateTicket.parse("hello")).toThrow(ZodError);
  });
});

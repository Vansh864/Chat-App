import { describe, it, expect, vi, afterEach } from "vitest";
import mongoose from "mongoose";

import { checkDBConnection } from "./checkDBconnection.js";

const readyState = mongoose.connection.readyState;

describe("checkDBConnection", () => {
  afterEach(() => {
    mongoose.connection.readyState = readyState;
  });

  const createMocks = () => {
    const req = {};

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    return { req, res, next };
  };

  it("should return 503 when database is disconnected", () => {
    // Arrange: Set up the test conditions
    mongoose.connection.readyState = 0;

    const { req, res, next } = createMocks();

    // Act: Execute the middleware
    checkDBConnection(req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Service Temporarily down - Please Try Again Later",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should call next when database is connected", () => {
    // Arrange: Set up the test conditions
    mongoose.connection.readyState = 1;

    const { req, res, next } = createMocks();

    // Act: Execute the middleware
    checkDBConnection(req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("should return 503 when database is connecting", () => {
    // Arrange: Set up the test conditions
    mongoose.connection.readyState = 2;

    const { req, res, next } = createMocks();

    // Act: Execute the middleware
    checkDBConnection(req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Service Temporarily down - Please Try Again Later",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 503 when database is disconnecting", () => {
    // Arrange: Set up the test conditions
    mongoose.connection.readyState = 3;

    const { req, res, next } = createMocks();

    // Act: Execute the middleware
    checkDBConnection(req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Service Temporarily down - Please Try Again Later",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

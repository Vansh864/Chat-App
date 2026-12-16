import { describe, it, expect, vi } from "vitest";

import { errorHandler } from "./errorHandler.js";

describe("errorHandler", () => {
  const createMocks = (statusCode, message) => {
    const err = { statusCode, message };

    const req = {};

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    return { err, req, res, next };
  };

  it("should return 404 when status code is 404", () => {
    // Arrange: Set up the test conditions

    const { err, req, res, next } = createMocks(404, "Test 1");

    // Act: Execute the middleware
    errorHandler(err, req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Test 1",
    });
  });

  it("should return 500 when status code is 200", () => {
    // Arrange: Set up the test conditions

    const { err, req, res, next } = createMocks(200, "Test 2");

    // Act: Execute the middleware
    errorHandler(err, req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Test 2",
    });
  });

  it("should return 500 when status code is 999", () => {
    // Arrange: Set up the test conditions

    const { err, req, res, next } = createMocks(999, "Test 3");

    // Act: Execute the middleware
    errorHandler(err, req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Test 3",
    });
  });

  it("should return 500 when status code is undefined", () => {
    // Arrange: Set up the test conditions

    const { err, req, res, next } = createMocks(undefined, "Test 4");

    // Act: Execute the middleware
    errorHandler(err, req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Test 4",
    });
  });

  it("should not modify the original error", () => {
    const { err, req, res, next } = createMocks(200, "Test");

    errorHandler(err, req, res, next);

    expect(err.statusCode).toBe(200);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it("should return 500 when status code is non integer", () => {
    // Arrange: Set up the test conditions

    const { err, req, res, next } = createMocks(404.5, "Test 4");

    // Act: Execute the middleware
    errorHandler(err, req, res, next);

    // Assert: Check the expected behaviour
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Test 4",
    });
  });
});

import { describe, it, expect, vi, afterEach } from "vitest";

import { errorHandler } from "./errorHandler.js";
import { AppError } from "../utils/AppError.js";

describe("errorHandler", () => {
  afterEach(() => vi.restoreAllMocks());

  const createMocks = (message, statusCode, isOperational, publicMessage) => {
    const err = new AppError(message, statusCode, isOperational, publicMessage);

    const req = {};

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    return { err, req, res, next };
  };

  it("should give publicMessage for operational AppError", () => {
    const { err, req, res, next } = createMocks(
      "message",
      404,
      true,
      "public message",
    );

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "public message",
    });
  });

  it("should return 500 for non operational AppError", () => {
    const { err, req, res, next } = createMocks(
      "message",
      404,
      false,
      "public message",
    );

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal Server Error",
    });
    expect(consoleSpy).toHaveBeenCalledWith(err);
  });

  it("should return 500 for ordinary Error", () => {
    const err = new Error("Something failed");

    const req = {};

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    const next = vi.fn();

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal Server Error",
    });
    expect(consoleSpy).toHaveBeenCalledWith(err);
  });

  it("should not log operational AppError", () => {
    const { err, req, res, next } = createMocks(
      "message",
      404,
      true,
      "public message",
    );

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(err, req, res, next);

    expect(consoleSpy).not.toHaveBeenCalled();
  });
});

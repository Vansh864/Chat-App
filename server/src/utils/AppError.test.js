import { describe, it, expect } from "vitest";

import { AppError } from "./AppError.js";

describe("AppError", () => {
  it("should preserve error properties and inheritance", () => {
    const err = new AppError("Error 1", 401);

    expect(err.name).toBe("AppError");
    expect(err.message).toBe("Error 1");
    expect(err.statusCode).toBe(401);
    expect(err instanceof Error).toBe(true);
    expect(err instanceof AppError).toBe(true);
  });

  it("should verify isOpeartional values", () => {
    const err1 = new AppError("Error 1", 401);
    const err2 = new AppError("Error 2", 401, false);

    expect(err1.isOperational).toBe(true);
    expect(err2.isOperational).toBe(false);
  });
});

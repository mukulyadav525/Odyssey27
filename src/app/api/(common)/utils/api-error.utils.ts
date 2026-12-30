export class ApiError extends Error {
  readonly statusCode: number;
  readonly isOperational = true;

  constructor(status: number, message: string) {
    super(message);
    this.statusCode = status;
    Error.captureStackTrace(this, this.constructor);
  }

  static notFound(message: string = "Not Found"): ApiError {
    return new ApiError(404, message);
  }

  static badRequest(message: string = "Bad Request"): ApiError {
    return new ApiError(400, message);
  }

  static unAuthorized(message: string = "Unauthorized"): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message: string = "Forbidden"): ApiError {
    return new ApiError(403, message);
  }

  static conflict(message: string = "Conflict"): ApiError {
    return new ApiError(409, message);
  }

  static tooManyRequests(message: string = "Too Many Requests"): ApiError {
    return new ApiError(429, message);
  }

  static internal(message: string = "Internal Server Error"): ApiError {
    return new ApiError(500, message);
  }
}

export default ApiError;

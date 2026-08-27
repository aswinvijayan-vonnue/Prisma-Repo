export class AppError extends Error {
  readonly statusCode: number;
  constructor(statusCode: number, msg: string) {
    super(msg);
    this.statusCode = statusCode;
  }
}
export class ValidationError extends AppError {
  constructor(msg: string, statusCode: number) {
    super(statusCode, msg);
    //to make instanceof check in catch block
    // Object.setPrototypeOf(this, ValidationError.prototype);
  }
}
export class NotFoundError extends AppError {
  constructor(msg: string, statusCode: number) {
    super(statusCode, msg);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(401, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(403, message);
  }
}

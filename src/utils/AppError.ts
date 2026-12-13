/** One problem with the request, e.g. an invalid field. */
export interface ErrorDetail {
  path: string;
  message: string;
  /** where the field came from: body, params or query */
  location?: 'body' | 'params' | 'query';
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = 'AppError';
  }

  static badRequest(message = 'Bad request', details?: ErrorDetail[]) {
    return new AppError(400, message, details);
  }
  static unauthorized(message = 'Authentication required') {
    return new AppError(401, message);
  }
  static forbidden(message = 'You do not have permission to perform this action') {
    return new AppError(403, message);
  }
  static notFound(message = 'Resource not found') {
    return new AppError(404, message);
  }
  static conflict(message = 'Resource already exists') {
    return new AppError(409, message);
  }
}

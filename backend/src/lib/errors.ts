export type ErrorFieldMap = Record<string, string>;

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: ErrorFieldMap;

  constructor(statusCode: number, code: string, message: string, details?: ErrorFieldMap) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

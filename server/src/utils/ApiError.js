export default class ApiError extends Error {
  /**
   * Structured HTTP error for centralized error middleware.
   * @param {number} statusCode
   * @param {string} message
   * @param {Array} [errors]
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

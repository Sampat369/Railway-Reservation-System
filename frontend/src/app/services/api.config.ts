import { HttpErrorResponse } from '@angular/common/http';

export const API_BASE_URL = 'http://localhost:8080/api';

export function extractErrorMessage(err: unknown, fallback = 'Operation failed. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object') {
      if (typeof body.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
      if (body.fieldErrors && typeof body.fieldErrors === 'object') {
        const firstMsg = Object.values(body.fieldErrors)[0];
        if (typeof firstMsg === 'string') {
          return firstMsg;
        }
      }
    }
    if (err.status === 0) {
      return 'Unable to reach backend API at http://localhost:8080. Verify Spring Boot is running.';
    }
    return err.message || fallback;
  }
  return fallback;
}

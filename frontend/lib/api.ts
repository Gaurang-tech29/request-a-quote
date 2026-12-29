import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  CreateRequestPayload,
  QuoteRequest,
} from '@/types/request';

const getApiBaseUrl = (): string => {
  const configured = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  return configured.replace(/\/+$/, '');
};

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string>;

  constructor(message: string, status: number, code: string, details?: Record<string, string>) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const parseJsonSafely = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const isApiErrorResponse = (value: unknown): value is ApiErrorResponse => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    (value as { success: unknown }).success === false &&
    'error' in value
  );
};

export const fetchRequests = async (
  category?: string,
  signal?: AbortSignal,
): Promise<QuoteRequest[]> => {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams();
  if (category && category.trim().length > 0) {
    params.set('category', category.trim());
  }

  const queryString = params.toString();
  const url = `${baseUrl}/api/requests${queryString ? `?${queryString}` : ''}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiClientError(
      'Unable to reach the server. Please check that the API is running and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  const body = await parseJsonSafely(response);

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiClientError(
        body.error.message,
        response.status,
        body.error.code,
        body.error.details,
      );
    }
    throw new ApiClientError(
      'Unable to load requests right now. Please try again.',
      response.status,
      'HTTP_ERROR',
    );
  }

  const successBody = body as ApiSuccessResponse<QuoteRequest[]> | null;
  if (!successBody || !Array.isArray(successBody.data)) {
    throw new ApiClientError(
      'Received an unexpected response from the server.',
      500,
      'INVALID_RESPONSE',
    );
  }

  return successBody.data;
};

export const createQuoteRequest = async (payload: CreateRequestPayload): Promise<QuoteRequest> => {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}/api/requests`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the server. Please check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  }

  const body = await parseJsonSafely(response);

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiClientError(
        body.error.message,
        response.status,
        body.error.code,
        body.error.details,
      );
    }
    throw new ApiClientError(
      'Unable to submit your request right now. Please try again.',
      response.status,
      'HTTP_ERROR',
    );
  }

  const successBody = body as ApiSuccessResponse<QuoteRequest> | null;
  if (!successBody || !successBody.data) {
    throw new ApiClientError(
      'Received an unexpected response from the server.',
      500,
      'INVALID_RESPONSE',
    );
  }

  return successBody.data;
};

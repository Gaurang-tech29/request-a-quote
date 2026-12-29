import type { ServiceCategory, UaeCity } from '@/lib/constants';

export interface QuoteRequest {
  id: string;
  title: string;
  category: ServiceCategory | string;
  budget: string;
  city: UaeCity | string;
  quoteCount: number;
  createdAt: string;
}

export interface CreateRequestPayload {
  title: string;
  category: string;
  budget: number;
  city: string;
}

export interface RequestFormValues {
  title: string;
  category: string;
  budget: string;
  city: string;
}

export type RequestFormField = keyof RequestFormValues;
export type RequestFormErrors = Partial<Record<RequestFormField, string>>;

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}

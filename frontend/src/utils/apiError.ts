import axios from 'axios';
import type { ApiErrorResponse } from '../types/apiError';

export function getApiErrorMessage(error: unknown, fallback: string) {
  const dataFromUnknownError = getDataFromUnknownError(error);

  if (dataFromUnknownError) {
    return extractMessage(dataFromUnknownError, fallback);
  }

  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  return extractMessage(error.response?.data, fallback);
}

function extractMessage(data: ApiErrorResponse | undefined, fallback: string) {
  const fieldMessage = data?.fields ? Object.values(data.fields)[0] : undefined;

  return fieldMessage || data?.message || fallback;
}

function getDataFromUnknownError(error: unknown) {
  if (!error || typeof error !== 'object' || !('response' in error)) {
    return undefined;
  }

  const response = error.response;

  if (!response || typeof response !== 'object' || !('data' in response)) {
    return undefined;
  }

  return response.data as ApiErrorResponse;
}

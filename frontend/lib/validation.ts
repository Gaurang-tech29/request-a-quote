import {
  BUDGET_MAX_AMOUNT,
  SERVICE_CATEGORIES,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  UAE_CITIES,
} from '@/lib/constants';
import type { RequestFormErrors, RequestFormValues } from '@/types/request';

const DECIMAL_WITH_UP_TO_TWO_PLACES = /^\d+(\.\d{1,2})?$/;

export const validateRequestForm = (values: RequestFormValues): RequestFormErrors => {
  const errors: RequestFormErrors = {};
  const trimmedTitle = values.title.trim();

  if (trimmedTitle.length === 0) {
    errors.title = 'Request title is required.';
  } else if (trimmedTitle.length < TITLE_MIN_LENGTH) {
    errors.title = `Request title must be at least ${TITLE_MIN_LENGTH} characters.`;
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Request title cannot exceed ${TITLE_MAX_LENGTH} characters.`;
  }

  if (!values.category) {
    errors.category = 'Please select a service category.';
  } else if (!(SERVICE_CATEGORIES as readonly string[]).includes(values.category)) {
    errors.category = 'Please select a valid service category.';
  }

  const trimmedBudget = values.budget.trim();
  if (trimmedBudget.length === 0) {
    errors.budget = 'Budget is required.';
  } else if (!/^-?\d+(\.\d+)?$/.test(trimmedBudget)) {
    errors.budget = 'Budget must be a valid numeric amount.';
  } else {
    const numericBudget = Number(trimmedBudget);
    if (!Number.isFinite(numericBudget)) {
      errors.budget = 'Budget must be a valid finite number.';
    } else if (numericBudget <= 0) {
      errors.budget = 'Budget must be greater than 0 AED.';
    } else if (numericBudget > BUDGET_MAX_AMOUNT) {
      errors.budget = `Budget cannot exceed AED ${BUDGET_MAX_AMOUNT.toLocaleString('en-US')}.`;
    } else if (!DECIMAL_WITH_UP_TO_TWO_PLACES.test(trimmedBudget)) {
      errors.budget = 'Budget can include at most two decimal places.';
    }
  }

  if (!values.city) {
    errors.city = 'Please select a city.';
  } else if (!(UAE_CITIES as readonly string[]).includes(values.city)) {
    errors.city = 'Please select a valid UAE city.';
  }

  return errors;
};

export const formatBudgetAed = (amount: string): string => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return `AED ${amount}`;
  }

  return `AED ${new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric)}`;
};

export const formatRequestDate = (isoTimestamp: string): string => {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

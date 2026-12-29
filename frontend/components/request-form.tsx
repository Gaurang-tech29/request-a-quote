'use client';

import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import { ApiClientError, createQuoteRequest } from '@/lib/api';
import { SERVICE_CATEGORIES, TITLE_MAX_LENGTH, UAE_CITIES } from '@/lib/constants';
import { validateRequestForm } from '@/lib/validation';
import type {
  QuoteRequest,
  RequestFormErrors,
  RequestFormField,
  RequestFormValues,
} from '@/types/request';

interface RequestFormProps {
  onCreated: (created: QuoteRequest) => void | Promise<void>;
  activeCategoryFilter: string;
  onShowAllCategories: () => void;
}

const INITIAL_VALUES: RequestFormValues = {
  title: '',
  category: '',
  budget: '',
  city: '',
};

export function RequestForm({
  onCreated,
  activeCategoryFilter,
  onShowAllCategories,
}: RequestFormProps) {
  const [values, setValues] = useState<RequestFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<RequestFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdNotice, setCreatedNotice] = useState<QuoteRequest | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronous ref guard prevents rapid double-clicks from firing duplicate POST requests
  // before React finishes flushing the disabled button state.
  const submittingRef = useRef(false);

  const handleFieldChange = (field: RequestFormField, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
    if (createdNotice) {
      setCreatedNotice(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setSubmitError(null);
    setCreatedNotice(null);

    const validationErrors = validateRequestForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      const created = await createQuoteRequest({
        title: values.title.trim(),
        category: values.category,
        budget: Number(values.budget.trim()),
        city: values.city,
      });

      setValues(INITIAL_VALUES);
      setCreatedNotice(created);
      await onCreated(created);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details) {
          setErrors({
            title: error.details.title,
            category: error.details.category,
            budget: error.details.budget,
            city: error.details.city,
          });
        }
        setSubmitError(error.message);
      } else {
        setSubmitError('An unexpected error occurred while submitting your request.');
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const hiddenByFilter =
    createdNotice !== null &&
    activeCategoryFilter.length > 0 &&
    activeCategoryFilter !== createdNotice.category;

  return (
    <section
      aria-labelledby="create-request-heading"
      className="rounded-lg border border-[#E2E8F0] bg-white p-5 sm:p-6"
    >
      <div className="mb-5">
        <h2
          id="create-request-heading"
          className="text-base font-semibold tracking-tight text-[#172033]"
        >
          New service request
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          All fields are required. Budgets are submitted in UAE Dirhams (AED).
        </p>
      </div>

      {createdNotice ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-sm text-[#166534]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium">Request submitted successfully</p>
            <p className="mt-0.5 text-xs text-[#15803D]">
              &ldquo;{createdNotice.title}&rdquo; is now open with 0 quotes.
              {hiddenByFilter ? (
                <>
                  {' '}
                  <button
                    type="button"
                    onClick={onShowAllCategories}
                    className="font-semibold underline underline-offset-2 hover:text-[#14532D]"
                  >
                    Show all categories
                  </button>{' '}
                  to view it.
                </>
              ) : null}
            </p>
          </div>
        </div>
      ) : null}

      {submitError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <p>{submitError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Request Title */}
        <div>
          <label
            htmlFor="request-title"
            className="mb-1.5 block text-sm font-medium text-[#172033]"
          >
            Request title
          </label>
          <input
            id="request-title"
            name="title"
            type="text"
            value={values.title}
            onChange={(event) => handleFieldChange('title', event.target.value)}
            placeholder="Corporate website development"
            maxLength={TITLE_MAX_LENGTH}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'request-title-error' : undefined}
            className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-[#172033] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8] ${
              errors.title
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
            }`}
          />
          {errors.title ? (
            <p id="request-title-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {errors.title}
            </p>
          ) : null}
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="request-category"
            className="mb-1.5 block text-sm font-medium text-[#172033]"
          >
            Category
          </label>
          <div className="relative">
            <select
              id="request-category"
              name="category"
              value={values.category}
              onChange={(event) => handleFieldChange('category', event.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'request-category-error' : undefined}
              className={`h-11 w-full appearance-none rounded-md border bg-white pl-3 pr-9 text-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8] ${
                values.category ? 'text-[#172033]' : 'text-[#94A3B8]'
              } ${
                errors.category
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            >
              <option value="" disabled>
                Select a service category
              </option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category} className="text-[#172033]">
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
          </div>
          {errors.category ? (
            <p id="request-category-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {errors.category}
            </p>
          ) : null}
        </div>

        {/* Budget in AED */}
        <div>
          <label
            htmlFor="request-budget"
            className="mb-1.5 block text-sm font-medium text-[#172033]"
          >
            Budget
          </label>
          <div
            className={`flex h-11 w-full overflow-hidden rounded-md border bg-white transition-colors focus-within:ring-2 ${
              errors.budget
                ? 'border-[#DC2626] focus-within:border-[#DC2626] focus-within:ring-[#DC2626]/20'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1] focus-within:border-[#2563EB] focus-within:ring-[#2563EB]/20'
            }`}
          >
            <span className="flex shrink-0 items-center border-r border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold tracking-wide text-[#475569]">
              AED
            </span>
            <input
              id="request-budget"
              name="budget"
              type="text"
              inputMode="decimal"
              value={values.budget}
              onChange={(event) => handleFieldChange('budget', event.target.value)}
              placeholder="5000.00"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.budget)}
              aria-describedby={errors.budget ? 'request-budget-error' : 'request-budget-hint'}
              className="h-full w-full min-w-0 bg-transparent px-3 text-sm tabular-nums text-[#172033] placeholder:text-[#94A3B8] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
            />
          </div>
          {errors.budget ? (
            <p id="request-budget-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {errors.budget}
            </p>
          ) : (
            <p id="request-budget-hint" className="mt-1.5 text-xs text-[#64748B]">
              Enter a positive amount with up to two decimal places.
            </p>
          )}
        </div>

        {/* City */}
        <div>
          <label htmlFor="request-city" className="mb-1.5 block text-sm font-medium text-[#172033]">
            City
          </label>
          <div className="relative">
            <select
              id="request-city"
              name="city"
              value={values.city}
              onChange={(event) => handleFieldChange('city', event.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? 'request-city-error' : undefined}
              className={`h-11 w-full appearance-none rounded-md border bg-white pl-3 pr-9 text-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8] ${
                values.city ? 'text-[#172033]' : 'text-[#94A3B8]'
              } ${
                errors.city
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
              }`}
            >
              <option value="" disabled>
                Select an emirate
              </option>
              {UAE_CITIES.map((city) => (
                <option key={city} value={city} className="text-[#172033]">
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
          </div>
          {errors.city ? (
            <p id="request-city-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {errors.city}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Submitting request...
            </>
          ) : (
            'Submit Request'
          )}
        </button>
      </form>
    </section>
  );
}

export const SERVICE_CATEGORIES = [
  'IT & Technology',
  'Business Setup',
  'Accounting & Tax',
  'Legal Services',
  'Marketing & Advertising',
  'HR & Recruitment',
  'Consulting',
  'Other',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const UAE_CITIES = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
] as const;

export type UaeCity = (typeof UAE_CITIES)[number];

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 120;
export const BUDGET_MAX_AMOUNT = 10_000_000;

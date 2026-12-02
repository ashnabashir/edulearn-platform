/**
 * Data Processing and Transformation Utilities
 * Comprehensive data manipulation, filtering, sorting, and transformation functions
 */

import { format, parse, isValid, differenceInDays, differenceInMinutes, addDays } from 'date-fns';

// ============================================================================
// TYPES
// ============================================================================

export interface DataTransformOptions {
  removeNulls?: boolean;
  removeDuplicates?: boolean;
  trimStrings?: boolean;
  lowercase?: boolean;
  uppercase?: boolean;
}

export interface FilterConfig {
  field: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'greaterThan' | 'lessThan' | 'greaterOrEqual' | 'lessOrEqual' | 'between' | 'in' | 'notIn';
  value: any;
  caseSensitive?: boolean;
}

export interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
  nullsFirst?: boolean;
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total?: number;
}

export interface GroupByResult<T> {
  key: string;
  items: T[];
  count: number;
}

export interface AggregateResult {
  sum: number;
  avg: number;
  min: number;
  max: number;
  count: number;
}

// ============================================================================
// ARRAY UTILITIES
// ============================================================================

/**
 * Remove duplicate items from array
 */
export const unique = <T>(array: T[], by?: keyof T | ((item: T) => any)): T[] => {
  if (!by) {
    return [...new Set(array)];
  }

  const seen = new Set<any>();
  return array.filter(item => {
    const key = typeof by === 'function' ? by(item) : item[by];
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

/**
 * Chunk array into smaller arrays
 */
export const chunk = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Flatten nested array
 */
export const flatten = <T>(array: (T | T[])[], depth: number = 1): T[] => {
  if (depth === 0) return array as T[];
  
  return array.reduce((acc, item) => {
    if (Array.isArray(item)) {
      acc.push(...flatten(item, depth - 1));
    } else {
      acc.push(item as T);
    }
    return acc;
  }, [] as T[]);
};

/**
 * Shuffle array randomly
 */
export const shuffle = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Sample random items from array
 */
export const sample = <T>(array: T[], count: number): T[] => {
  const shuffled = shuffle(array);
  return shuffled.slice(0, Math.min(count, array.length));
};

/**
 * Partition array into two arrays based on predicate
 */
export const partition = <T>(array: T[], predicate: (item: T) => boolean): [T[], T[]] => {
  const truthy: T[] = [];
  const falsy: T[] = [];
  
  array.forEach(item => {
    if (predicate(item)) {
      truthy.push(item);
    } else {
      falsy.push(item);
    }
  });
  
  return [truthy, falsy];
};

/**
 * Zip multiple arrays together
 */
export const zip = <T>(...arrays: T[][]): T[][] => {
  const maxLength = Math.max(...arrays.map(arr => arr.length));
  const result: T[][] = [];
  
  for (let i = 0; i < maxLength; i++) {
    result.push(arrays.map(arr => arr[i]));
  }
  
  return result;
};

/**
 * Intersection of multiple arrays
 */
export const intersection = <T>(...arrays: T[][]): T[] => {
  if (arrays.length === 0) return [];
  if (arrays.length === 1) return arrays[0];
  
  const [first, ...rest] = arrays;
  return first.filter(item => rest.every(arr => arr.includes(item)));
};

/**
 * Union of multiple arrays
 */
export const union = <T>(...arrays: T[][]): T[] => {
  return unique(arrays.flat());
};

/**
 * Difference between two arrays
 */
export const difference = <T>(array1: T[], array2: T[]): T[] => {
  return array1.filter(item => !array2.includes(item));
};

/**
 * Symmetric difference between two arrays
 */
export const symmetricDifference = <T>(array1: T[], array2: T[]): T[] => {
  return [
    ...difference(array1, array2),
    ...difference(array2, array1),
  ];
};

/**
 * Range of numbers
 */
export const range = (start: number, end?: number, step: number = 1): number[] => {
  if (end === undefined) {
    end = start;
    start = 0;
  }
  
  const result: number[] = [];
  if (step > 0) {
    for (let i = start; i < end; i += step) {
      result.push(i);
    }
  } else if (step < 0) {
    for (let i = start; i > end; i += step) {
      result.push(i);
    }
  }
  
  return result;
};

/**
 * Compact array (remove falsy values)
 */
export const compact = <T>(array: (T | null | undefined | false | 0 | '')[]): T[] => {
  return array.filter(Boolean) as T[];
};

/**
 * Count occurrences of items
 */
export const countBy = <T>(array: T[], by?: keyof T | ((item: T) => any)): Record<string, number> => {
  const counts: Record<string, number> = {};
  
  array.forEach(item => {
    const key = by
      ? typeof by === 'function'
        ? String(by(item))
        : String(item[by])
      : String(item);
    
    counts[key] = (counts[key] || 0) + 1;
  });
  
  return counts;
};

// ============================================================================
// OBJECT UTILITIES
// ============================================================================

/**
 * Deep clone object
 */
export const cloneDeep = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as any;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => cloneDeep(item)) as any;
  }
  
  if (obj instanceof Object) {
    const cloned: any = {};
    Object.keys(obj).forEach(key => {
      cloned[key] = cloneDeep((obj as any)[key]);
    });
    return cloned;
  }
  
  return obj;
};

/**
 * Deep merge objects
 */
export const mergeDeep = <T extends Record<string, any>>(...objects: Partial<T>[]): T => {
  const result: any = {};
  
  objects.forEach(obj => {
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = mergeDeep(result[key] || {}, value);
      } else {
        result[key] = value;
      }
    });
  });
  
  return result;
};

/**
 * Pick specific keys from object
 */
export const pick = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> => {
  const result: any = {};
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
};

/**
 * Omit specific keys from object
 */
export const omit = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> => {
  const result: any = { ...obj };
  keys.forEach(key => {
    delete result[key];
  });
  return result;
};

/**
 * Get nested property value
 */
export const get = <T = any>(obj: any, path: string, defaultValue?: T): T => {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined) {
      return defaultValue as T;
    }
    result = result[key];
  }
  
  return result !== undefined ? result : (defaultValue as T);
};

/**
 * Set nested property value
 */
export const set = (obj: any, path: string, value: any): void => {
  const keys = path.split('.');
  const lastKey = keys.pop()!;
  let current = obj;
  
  for (const key of keys) {
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  
  current[lastKey] = value;
};

/**
 * Check if object has nested property
 */
export const has = (obj: any, path: string): boolean => {
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined || !(key in current)) {
      return false;
    }
    current = current[key];
  }
  
  return true;
};

/**
 * Map object values
 */
export const mapValues = <T extends Record<string, any>, R>(
  obj: T,
  mapper: (value: T[keyof T], key: keyof T) => R
): Record<keyof T, R> => {
  const result: any = {};
  
  (Object.keys(obj) as (keyof T)[]).forEach(key => {
    result[key] = mapper(obj[key], key);
  });
  
  return result;
};

/**
 * Map object keys
 */
export const mapKeys = <T extends Record<string, any>>(
  obj: T,
  mapper: (key: keyof T, value: T[keyof T]) => string
): Record<string, T[keyof T]> => {
  const result: any = {};
  
  (Object.keys(obj) as (keyof T)[]).forEach(key => {
    const newKey = mapper(key, obj[key]);
    result[newKey] = obj[key];
  });
  
  return result;
};

/**
 * Invert object (swap keys and values)
 */
export const invert = <T extends Record<string, string | number>>(
  obj: T
): Record<string, keyof T> => {
  const result: any = {};
  
  Object.keys(obj).forEach(key => {
    result[obj[key]] = key;
  });
  
  return result;
};

/**
 * Flatten nested object
 */
export const flattenObject = (obj: Record<string, any>, prefix: string = ''): Record<string, any> => {
  const result: Record<string, any> = {};
  
  Object.keys(obj).forEach(key => {
    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey));
    } else {
      result[newKey] = value;
    }
  });
  
  return result;
};

/**
 * Unflatten object
 */
export const unflattenObject = (obj: Record<string, any>): Record<string, any> => {
  const result: Record<string, any> = {};
  
  Object.keys(obj).forEach(key => {
    set(result, key, obj[key]);
  });
  
  return result;
};

// ============================================================================
// FILTERING & SORTING
// ============================================================================

/**
 * Filter array by multiple conditions
 */
export const filterBy = <T extends Record<string, any>>(
  array: T[],
  filters: FilterConfig[]
): T[] => {
  return array.filter(item => {
    return filters.every(filter => {
      const value = get(item, filter.field);
      const { operator, value: filterValue, caseSensitive = true } = filter;
      
      // Handle case sensitivity for strings
      const normalizeValue = (v: any) => {
        if (typeof v === 'string' && !caseSensitive) {
          return v.toLowerCase();
        }
        return v;
      };
      
      const normalizedValue = normalizeValue(value);
      const normalizedFilterValue = normalizeValue(filterValue);
      
      switch (operator) {
        case 'equals':
          return normalizedValue === normalizedFilterValue;
        case 'notEquals':
          return normalizedValue !== normalizedFilterValue;
        case 'contains':
          return typeof normalizedValue === 'string' && normalizedValue.includes(normalizedFilterValue);
        case 'notContains':
          return typeof normalizedValue === 'string' && !normalizedValue.includes(normalizedFilterValue);
        case 'greaterThan':
          return normalizedValue > normalizedFilterValue;
        case 'lessThan':
          return normalizedValue < normalizedFilterValue;
        case 'greaterOrEqual':
          return normalizedValue >= normalizedFilterValue;
        case 'lessOrEqual':
          return normalizedValue <= normalizedFilterValue;
        case 'between':
          return normalizedValue >= filterValue[0] && normalizedValue <= filterValue[1];
        case 'in':
          return Array.isArray(filterValue) && filterValue.map(normalizeValue).includes(normalizedValue);
        case 'notIn':
          return Array.isArray(filterValue) && !filterValue.map(normalizeValue).includes(normalizedValue);
        default:
          return true;
      }
    });
  });
};

/**
 * Sort array by multiple fields
 */
export const sortBy = <T extends Record<string, any>>(
  array: T[],
  sorts: SortConfig[]
): T[] => {
  return [...array].sort((a, b) => {
    for (const sort of sorts) {
      const aValue = get(a, sort.field);
      const bValue = get(b, sort.field);
      
      // Handle nulls
      if (aValue === null || aValue === undefined) {
        return sort.nullsFirst ? -1 : 1;
      }
      if (bValue === null || bValue === undefined) {
        return sort.nullsFirst ? 1 : -1;
      }
      
      // Compare values
      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      }
      
      if (comparison !== 0) {
        return sort.direction === 'asc' ? comparison : -comparison;
      }
    }
    
    return 0;
  });
};

/**
 * Search array by query string
 */
export const searchBy = <T extends Record<string, any>>(
  array: T[],
  query: string,
  fields: (keyof T)[],
  caseSensitive: boolean = false
): T[] => {
  if (!query) return array;
  
  const normalizedQuery = caseSensitive ? query : query.toLowerCase();
  
  return array.filter(item => {
    return fields.some(field => {
      const value = String(item[field] || '');
      const normalizedValue = caseSensitive ? value : value.toLowerCase();
      return normalizedValue.includes(normalizedQuery);
    });
  });
};

/**
 * Paginate array
 */
export const paginate = <T>(
  array: T[],
  config: PaginationConfig
): { items: T[]; pagination: Required<PaginationConfig> } => {
  const { page, pageSize } = config;
  const total = array.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = array.slice(start, end);
  
  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
    },
  };
};

// ============================================================================
// GROUPING & AGGREGATION
// ============================================================================

/**
 * Group array by field or function
 */
export const groupBy = <T>(
  array: T[],
  by: keyof T | ((item: T) => string)
): GroupByResult<T>[] => {
  const groups: Record<string, T[]> = {};
  
  array.forEach(item => {
    const key = typeof by === 'function' ? by(item) : String(item[by]);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  });
  
  return Object.entries(groups).map(([key, items]) => ({
    key,
    items,
    count: items.length,
  }));
};

/**
 * Aggregate numeric values
 */
export const aggregate = (values: number[]): AggregateResult => {
  if (values.length === 0) {
    return {
      sum: 0,
      avg: 0,
      min: 0,
      max: 0,
      count: 0,
    };
  }
  
  const sum = values.reduce((acc, val) => acc + val, 0);
  const avg = sum / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  
  return {
    sum,
    avg,
    min,
    max,
    count: values.length,
  };
};

/**
 * Aggregate array by field
 */
export const aggregateBy = <T extends Record<string, any>>(
  array: T[],
  field: keyof T
): AggregateResult => {
  const values = array.map(item => Number(item[field]) || 0);
  return aggregate(values);
};

/**
 * Pivot table transformation
 */
export const pivot = <T extends Record<string, any>>(
  array: T[],
  rowKey: keyof T,
  columnKey: keyof T,
  valueKey: keyof T,
  aggregator: (values: any[]) => any = values => values[0]
): Record<string, Record<string, any>> => {
  const result: Record<string, Record<string, any>> = {};
  
  array.forEach(item => {
    const row = String(item[rowKey]);
    const col = String(item[columnKey]);
    const value = item[valueKey];
    
    if (!result[row]) {
      result[row] = {};
    }
    
    if (!result[row][col]) {
      result[row][col] = [];
    }
    
    result[row][col].push(value);
  });
  
  // Apply aggregator
  Object.keys(result).forEach(row => {
    Object.keys(result[row]).forEach(col => {
      result[row][col] = aggregator(result[row][col]);
    });
  });
  
  return result;
};

// ============================================================================
// DATA TRANSFORMATION
// ============================================================================

/**
 * Transform data with options
 */
export const transform = <T>(data: T, options: DataTransformOptions): T => {
  let result = cloneDeep(data);
  
  if (options.removeNulls) {
    result = removeNulls(result);
  }
  
  if (Array.isArray(result) && options.removeDuplicates) {
    result = unique(result as any) as any;
  }
  
  if (typeof result === 'string') {
    if (options.trimStrings) {
      result = (result as any).trim();
    }
    if (options.lowercase) {
      result = (result as any).toLowerCase();
    }
    if (options.uppercase) {
      result = (result as any).toUpperCase();
    }
  } else if (typeof result === 'object') {
    result = mapValues(result as any, (value, key) => {
      if (typeof value === 'string') {
        if (options.trimStrings) {
          value = value.trim();
        }
        if (options.lowercase) {
          value = value.toLowerCase();
        }
        if (options.uppercase) {
          value = value.toUpperCase();
        }
      }
      return value;
    }) as any;
  }
  
  return result;
};

/**
 * Remove null and undefined values
 */
const removeNulls = <T>(obj: T): T => {
  if (Array.isArray(obj)) {
    return obj.filter(item => item !== null && item !== undefined).map(removeNulls) as any;
  }
  
  if (obj && typeof obj === 'object') {
    const result: any = {};
    Object.keys(obj).forEach(key => {
      const value = (obj as any)[key];
      if (value !== null && value !== undefined) {
        result[key] = removeNulls(value);
      }
    });
    return result;
  }
  
  return obj;
};

/**
 * Normalize string
 */
export const normalize = (str: string, options: {
  lowercase?: boolean;
  trim?: boolean;
  removeAccents?: boolean;
  removeSpecialChars?: boolean;
} = {}): string => {
  let result = str;
  
  if (options.trim) {
    result = result.trim();
  }
  
  if (options.lowercase) {
    result = result.toLowerCase();
  }
  
  if (options.removeAccents) {
    result = result.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  
  if (options.removeSpecialChars) {
    result = result.replace(/[^a-zA-Z0-9\s]/g, '');
  }
  
  return result;
};

/**
 * Slugify string
 */
export const slugify = (str: string): string => {
  return normalize(str, {
    lowercase: true,
    trim: true,
    removeAccents: true,
  })
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

/**
 * Truncate string
 */
export const truncate = (str: string, length: number, suffix: string = '...'): string => {
  if (str.length <= length) return str;
  return str.substring(0, length - suffix.length) + suffix;
};

/**
 * Extract initials from name
 */
export const getInitials = (name: string, maxLength: number = 2): string => {
  const words = name.trim().split(/\s+/);
  const initials = words.map(word => word[0]?.toUpperCase() || '').join('');
  return initials.substring(0, maxLength);
};

// ============================================================================
// DATE UTILITIES
// ============================================================================

/**
 * Parse date from multiple formats
 */
export const parseDate = (dateString: string, formats: string[] = [
  'yyyy-MM-dd',
  'MM/dd/yyyy',
  'dd/MM/yyyy',
  'yyyy-MM-dd HH:mm:ss',
  'MM/dd/yyyy HH:mm:ss',
]): Date | null => {
  for (const fmt of formats) {
    try {
      const date = parse(dateString, fmt, new Date());
      if (isValid(date)) {
        return date;
      }
    } catch (error) {
      continue;
    }
  }
  return null;
};

/**
 * Format date range
 */
export const formatDateRange = (start: Date, end: Date, fmt: string = 'MMM dd, yyyy'): string => {
  if (format(start, 'yyyy-MM-dd') === format(end, 'yyyy-MM-dd')) {
    return format(start, fmt);
  }
  return `${format(start, fmt)} - ${format(end, fmt)}`;
};

/**
 * Get date range
 */
export const getDateRange = (start: Date, end: Date, interval: 'day' | 'week' | 'month' = 'day'): Date[] => {
  const dates: Date[] = [];
  let current = start;
  
  while (current <= end) {
    dates.push(current);
    switch (interval) {
      case 'day':
        current = addDays(current, 1);
        break;
      case 'week':
        current = addDays(current, 7);
        break;
      case 'month':
        current = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
        break;
    }
  }
  
  return dates;
};

/**
 * Check if date is in range
 */
export const isDateInRange = (date: Date, start: Date, end: Date): boolean => {
  return date >= start && date <= end;
};

/**
 * Get relative time string
 */
export const getRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMinutes = differenceInMinutes(now, date);
  const diffDays = differenceInDays(now, date);
  
  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
};

// ============================================================================
// NUMBER UTILITIES
// ============================================================================

/**
 * Clamp number between min and max
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

/**
 * Round to precision
 */
export const roundTo = (value: number, precision: number): number => {
  const multiplier = Math.pow(10, precision);
  return Math.round(value * multiplier) / multiplier;
};

/**
 * Format as percentage
 */
export const toPercent = (value: number, total: number, precision: number = 1): string => {
  if (total === 0) return '0%';
  const percent = (value / total) * 100;
  return `${roundTo(percent, precision)}%`;
};

/**
 * Generate random number in range
 */
export const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Generate random float in range
 */
export const randomFloat = (min: number, max: number, precision: number = 2): number => {
  const value = Math.random() * (max - min) + min;
  return roundTo(value, precision);
};

/**
 * Check if number is in range
 */
export const inRange = (value: number, min: number, max: number, inclusive: boolean = true): boolean => {
  return inclusive
    ? value >= min && value <= max
    : value > min && value < max;
};

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Validate email
 */
export const isEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Validate URL
 */
export const isURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate phone number
 */
export const isPhoneNumber = (phone: string): boolean => {
  const regex = /^[\d\s()+-]+$/;
  return regex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate credit card number (Luhn algorithm)
 */
export const isCreditCard = (cardNumber: string): boolean => {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  
  let sum = 0;
  let isEven = false;
  
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

/**
 * Validate strong password
 */
export const isStrongPassword = (password: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong' | 'very strong';
  issues: string[];
} => {
  const issues: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' | 'very strong' = 'weak';
  
  if (password.length < 8) {
    issues.push('Password must be at least 8 characters');
  }
  if (!/[a-z]/.test(password)) {
    issues.push('Must contain lowercase letter');
  }
  if (!/[A-Z]/.test(password)) {
    issues.push('Must contain uppercase letter');
  }
  if (!/\d/.test(password)) {
    issues.push('Must contain number');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    issues.push('Must contain special character');
  }
  
  const score = 5 - issues.length;
  if (score >= 5) strength = 'very strong';
  else if (score >= 4) strength = 'strong';
  else if (score >= 3) strength = 'medium';
  
  return {
    isValid: issues.length === 0,
    strength,
    issues,
  };
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Array
  unique,
  chunk,
  flatten,
  shuffle,
  sample,
  partition,
  zip,
  intersection,
  union,
  difference,
  symmetricDifference,
  range,
  compact,
  countBy,
  
  // Object
  cloneDeep,
  mergeDeep,
  pick,
  omit,
  get,
  set,
  has,
  mapValues,
  mapKeys,
  invert,
  flattenObject,
  unflattenObject,
  
  // Filtering & Sorting
  filterBy,
  sortBy,
  searchBy,
  paginate,
  
  // Grouping & Aggregation
  groupBy,
  aggregate,
  aggregateBy,
  pivot,
  
  // Transformation
  transform,
  normalize,
  slugify,
  truncate,
  getInitials,
  
  // Date
  parseDate,
  formatDateRange,
  getDateRange,
  isDateInRange,
  getRelativeTime,
  
  // Number
  clamp,
  roundTo,
  toPercent,
  randomInt,
  randomFloat,
  inRange,
  
  // Validation
  isEmail,
  isURL,
  isPhoneNumber,
  isCreditCard,
  isStrongPassword,
};

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format date
export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

// Format relative time
export function formatRelativeTime(date: string | Date) {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(date);
}

// Format price
export function formatPrice(price: number | undefined | null, decimals = 2) {
  if (price === undefined || price === null) return '-';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(price);
}

// Get signal type color
export function getSignalTypeColor(type: string) {
  switch (type) {
    case 'BUY':
      return 'text-green-500 bg-green-500/10';
    case 'SELL':
      return 'text-red-500 bg-red-500/10';
    case 'HOLD':
      return 'text-yellow-500 bg-yellow-500/10';
    case 'WATCH':
      return 'text-blue-500 bg-blue-500/10';
    default:
      return 'text-gray-500 bg-gray-500/10';
  }
}

// Get risk level color
export function getRiskLevelColor(level: string) {
  switch (level) {
    case 'LOW':
      return 'text-green-500 bg-green-500/10';
    case 'MEDIUM':
      return 'text-yellow-500 bg-yellow-500/10';
    case 'HIGH':
      return 'text-orange-500 bg-orange-500/10';
    case 'EXTREME':
      return 'text-red-500 bg-red-500/10';
    default:
      return 'text-gray-500 bg-gray-500/10';
  }
}

// Get confidence color
export function getConfidenceColor(confidence: number) {
  if (confidence >= 80) return 'text-green-500';
  if (confidence >= 60) return 'text-yellow-500';
  if (confidence >= 40) return 'text-orange-500';
  return 'text-red-500';
}

// Get status color
export function getStatusColor(status: string) {
  switch (status) {
    case 'ACTIVE':
      return 'text-green-500 bg-green-500/10';
    case 'ARCHIVED':
      return 'text-gray-500 bg-gray-500/10';
    case 'EXPIRED':
      return 'text-red-500 bg-red-500/10';
    default:
      return 'text-gray-500 bg-gray-500/10';
  }
}

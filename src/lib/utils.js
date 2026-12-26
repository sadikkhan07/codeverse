import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const CODEVERSE_COLORS = {
  dark: '#213843',
  teal: '#468D8B',
  slate: '#7483A8',
  warm: '#F6DAC0',
  amber: '#FEAF76',
  rust: '#DA6D58',
};

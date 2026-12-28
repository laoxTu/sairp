import { Injectable } from '@angular/core';
import { FieldState } from '@angular/forms/signals';
import { TagSeverity } from 'primeng/tag';

import { password } from '@/generals/web/i18n.js';

export interface PasswordStrength {
  percent: number;
  color: string;
  label: string;
  severity: TagSeverity;
}

export const passwordStrengths: Omit<PasswordStrength, 'percent'>[] = [
  {
    label: password.strength.xw,
    color: 'var(--color-zinc-500)',
    severity: 'secondary',
  },
  {
    label: password.strength.wk,
    color: 'var(--color-red-500)',
    severity: 'danger',
  },
  {
    label: password.strength.md,
    color: 'var(--color-amber-500)',
    severity: 'warn',
  },
  {
    label: password.strength.st,
    color: 'var(--color-sky-500)',
    severity: 'info',
  },
  {
    label: password.strength.xs,
    color: 'var(--color-lime-500)',
    severity: 'success',
  },
];

@Injectable({
  providedIn: 'root',
})
export class FormsService {
  invalid(state?: FieldState<string, string>): boolean {
    return (state && state.touched() && state.invalid()) ?? false;
  }

  error(state: FieldState<string, string>): string {
    return state.errors()[0]?.message ?? '';
  }

  styles = {
    popup: { minWidth: '24rem', maxWidth: '95%' },
    grid: 'grid md:grid-cols-2 lg:grid-cols-4 gap-2 grid-flow-dense',
    full: 'md:col-span-2 lg:col-span-4',
    half: 'lg:col-span-2',
  };

  getPasswordStrength(value: string): PasswordStrength | null {
    if (!value) return null;

    let score = 0;

    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^a-zA-Z0-9]/.test(value)) score++;

    const percent = Math.min(
      100,
      (100 * score) / (passwordStrengths.length - 1),
    );
    const strength = passwordStrengths[score] ?? passwordStrengths.at(-1);
    return {
      ...strength,
      percent,
    };
  }
}

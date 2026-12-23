import { Injectable } from '@angular/core';
import { FieldState } from '@angular/forms/signals';
import { TagSeverity } from 'primeng/tag';

export interface PasswordStrength {
  percent: number;
  color: string;
  label: string;
  severity: TagSeverity;
}

export const passwordStrengths: Omit<PasswordStrength, 'percent'>[] = [
  {
    label: $localize`:@@strength-xw:极弱`,
    color: 'var(--color-zinc-500)',
    severity: 'secondary',
  },
  {
    label: $localize`:@@strength-wk:弱`,
    color: 'var(--color-red-500)',
    severity: 'danger',
  },
  {
    label: $localize`:@@strength-md:中`,
    color: 'var(--color-amber-500)',
    severity: 'warn',
  },
  {
    label: $localize`:@@strength-st:强`,
    color: 'var(--color-sky-500)',
    severity: 'info',
  },
  {
    label: $localize`:@@strength-xs:极强`,
    color: 'var(--color-lime-500)',
    severity: 'success',
  },
];

@Injectable({
  providedIn: 'root',
})
export class FormsService {
  invalid(state: FieldState<string, string>): boolean {
    return state.touched() && state.invalid();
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

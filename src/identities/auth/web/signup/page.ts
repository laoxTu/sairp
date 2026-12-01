import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { Eye, EyeSlash, Spinner } from '@primeicons/angular';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule, TagSeverity } from 'primeng/tag';

import {
  ComponentBase,
  FormsService,
} from '@/generals/web/components/index.js';

import type { SignUpDto } from '../../index.ts';
import { AuthProxy } from '../auth.proxy.ts';

interface Strength {
  percent: number;
  color: string;
  label: string;
  severity: TagSeverity;
}

@Component({
  imports: [
    FormField,
    FormRoot,
    IconFieldModule,
    InputPasswordModule,
    InputTextModule,
    InputIconModule,
    CardModule,
    TagModule,
    FloatLabelModule,
    ButtonModule,
    ProgressBarModule,
    Eye,
    EyeSlash,
    Spinner,
  ],
  selector: 'main',
  host: {
    class: 'flex-1 w-full flex',
  },
  templateUrl: './page.html',
})
export class SignUpPage extends ComponentBase {
  protected readonly route = inject(ActivatedRoute);
  protected readonly forms = inject(FormsService);
  protected readonly auth = inject(AuthProxy);
  protected readonly router = inject(Router);
  protected readonly model = signal<SignUpDto>({ email: '', password: '' });

  protected readonly strengths: Omit<Strength, 'percent'>[] = [
    {
      label: $localize`极弱`,
      color: 'var(--color-zinc-500)',
      severity: 'secondary',
    },
    {
      label: $localize`弱`,
      color: 'var(--color-red-500)',
      severity: 'danger',
    },
    {
      label: $localize`中`,
      color: 'var(--color-amber-500)',
      severity: 'warn',
    },
    {
      label: $localize`强`,
      color: 'var(--color-sky-500)',
      severity: 'info',
    },
    {
      label: $localize`极强`,
      color: 'var(--color-lime-500)',
      severity: 'success',
    },
  ];

  mask: boolean = true;

  get strengthInfo() {
    const password = this.signUp.password().value();
    return this.getStrength(password);
  }

  getStrength(value: string): Strength | null {
    if (!value) return null;

    let score = 0;

    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^a-zA-Z0-9]/.test(value)) score++;

    const percent = Math.min(100, (100 * score) / (this.strengths.length - 1));
    const strength = this.strengths[score] ?? this.strengths.at(-1);
    return {
      ...strength,
      percent,
    };
  }

  /**
   * The form itself. Its submission options let `<form [formRoot]>` run the
   * request only once both fields are valid, and block double submits.
   */
  protected readonly signUp = form(
    this.model,
    (path) => {
      required(path.email, { message: $localize`请输入邮箱地址。` });
      email(path.email, { message: $localize`邮箱格式不正确。` });
      required(path.password, { message: $localize`请输入密码。` });
      minLength(path.password, 8, { message: $localize`密码长度至少为8位。` });
    },
    {
      submission: {
        action: async (field) => {
          this.signUp.email();
          try {
            await this.auth.signUp(field().value());
            const source = this.route.snapshot.queryParamMap.get('source');
            if (source && source.startsWith('/') && !source.startsWith('//')) {
              this.router.navigateByUrl(source);
              return;
            }
            this.router.navigateByUrl('/');
          } catch (error) {
            this.handle(error);
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}

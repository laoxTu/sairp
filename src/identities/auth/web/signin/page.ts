import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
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

import { FormsService } from '@/generals/web/components/index.js';

import type { SignInDto } from '../../index.ts';
import { errors } from '../../index.ts';
import { AuthService } from '../auth.service.ts';

@Component({
  imports: [
    FormField,
    FormRoot,
    IconFieldModule,
    InputPasswordModule,
    InputTextModule,
    InputIconModule,
    CardModule,
    FloatLabelModule,
    ButtonModule,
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
export class SignInPage {
  protected readonly route = inject(ActivatedRoute);
  protected readonly forms = inject(FormsService);
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);
  /** Why the last attempt failed, or `null` when nothing failed. */
  protected readonly failure = signal<string | null>(null);
  protected readonly model = signal<SignInDto>({ email: '', password: '' });

  mask: boolean = true;

  /**
   * The form itself. Its submission options let `<form [formRoot]>` run the
   * request only once both fields are valid, and block double submits.
   */
  protected readonly signIn = form(
    this.model,
    (path) => {
      required(path.email, { message: $localize`请输入邮箱地址。` });
      email(path.email, { message: $localize`邮箱格式不正确。` });
      required(path.password, { message: $localize`请输入密码。` });
    },
    {
      submission: {
        action: async (field) => {
          this.signIn.email();
          this.failure.set(null);
          try {
            await this.auth.signIn(field().value());
            const source = this.route.snapshot.queryParamMap.get('source');
            if (source && source.startsWith('/') && !source.startsWith('//')) {
              this.router.navigateByUrl(source);
              return;
            }
            this.router.navigateByUrl('/');
          } catch (error) {
            this.failure.set(describeFailure(error));
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}

/** Turns an HTTP failure into a message the form can show as it is. */
function describeFailure(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 0:
        return $localize`无法连接服务器，请检查网络后重试。`;
      // The API answers 401 for a wrong email and a wrong password alike.
      case 401:
        switch (error.error.message) {
          case errors.invalidAccount:
            return $localize`邮箱或密码不正确。`;
          case errors.lockedAccount:
            return $localize`您的账号已经锁定，请联系管理员。`;
          default:
            return $localize`账户未授权。`;
        }
      // Raised by the API's cross-origin protection, e.g. a stale tab.
      case 403:
        return $localize`请求被拒绝，请刷新页面后重试。`;
      case 429:
        return $localize`尝试次数过多，请稍后再试。`;
    }
  }
  return $localize`登录失败，请稍后再试。`;
}

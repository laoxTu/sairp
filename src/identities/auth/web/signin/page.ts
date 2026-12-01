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

import {
  ComponentBase,
  FormsService,
} from '@/generals/web/components/index.js';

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
export class SignInPage extends ComponentBase {
  protected readonly route = inject(ActivatedRoute);
  protected readonly forms = inject(FormsService);
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);
  protected readonly model = signal<SignInDto>({ email: '', password: '' });

  constructor() {
    super();
    this.error({
      [errors.account.invalid.code]: $localize`邮箱或密码不正确。`,
      [errors.account.locked.code]: $localize`您的账号已经锁定，请联系管理员。`,
    });
  }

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
          try {
            await this.auth.signIn(field().value());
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

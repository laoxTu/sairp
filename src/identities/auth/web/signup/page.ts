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
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';

import {
  ComponentBase,
  FormsService,
  LogoComponent,
} from '@/generals/web/components.js';
import type { SignUpDto } from '@g/dtos.js';
import { AuthProxy } from '@g/web/proxy.js';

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
    LogoComponent,
  ],
  selector: 'sign-up',
  host: {
    class: 'app',
  },
  templateUrl: './page.html',
})
export class SignUpPage extends ComponentBase {
  protected readonly route = inject(ActivatedRoute);
  protected readonly forms = inject(FormsService);
  protected readonly auth = inject(AuthProxy);
  protected readonly router = inject(Router);
  protected readonly model = signal<SignUpDto>({ email: '', password: '' });

  mask: boolean = true;

  /**
   * The form itself. Its submission options let `<form [formRoot]>` run the
   * request only once both fields are valid, and block double submits.
   */
  protected readonly signUp = form(
    this.model,
    (path) => {
      required(path.email, {
        message: $localize`:@@warn-email_required:必须输入邮箱。`,
      });
      email(path.email, {
        message: $localize`:@@warn-email_invalid:邮箱格式不正确。`,
      });
      required(path.password, {
        message: $localize`:@@warn-password_required:必须输入密码。`,
      });
      minLength(path.password, 8, {
        message: $localize`:@@warn-password_length:密码长度至少为8位。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          this.signUp.email();
          try {
            await this.auth.signUp(field().value());
            const source = this.route.snapshot.queryParamMap.get('source');
            if (source && source.startsWith('/') && !source.startsWith('//')) {
              await this.router.navigateByUrl(source);
              return;
            }
            await this.router.navigateByUrl('/');
          } catch (error) {
            await this.handle(error);
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}

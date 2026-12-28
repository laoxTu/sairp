import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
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
  LogoComponent,
} from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { identities } from '@/identities/web/i18n.js';
import type { SignInDto } from '@g/dtos.js';

import { errors } from '../../constants.js';
import { AuthService } from '../auth.service.js';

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
    LogoComponent,
  ],
  selector: 'sign-in',
  host: {
    class: 'app',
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
      [errors.account.invalid.code]: identities.warn.accountInvalid,
      [errors.account.locked.code]: identities.warn.accountLocked,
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
      forms.validate.required(path.email, identities.dict.email);
      email(path.email, {
        message: identities.warn.emailInvalid,
      });
      forms.validate.required(path.password, identities.dict.password);
    },
    {
      submission: {
        action: async (field) => {
          this.signIn.email();
          try {
            await this.auth.signIn(field().value());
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

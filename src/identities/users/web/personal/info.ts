import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  minLength,
  validate,
} from '@angular/forms/signals';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { identities, users } from '@/generated/web/i18n.js';
import { errors } from '@/identities/auth/constants.js';
import { AuthService } from '@/identities/auth/web/auth.service.js';
import { PasswordResetProxy } from '@/identities/auth/web/password-reset.proxy.js';
import { UserService } from '@/identities/users/web/service.js';

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

function emptyPasswordForm(): PasswordForm {
  return { currentPassword: '', newPassword: '', confirmPassword: '' };
}

@Component({
  imports: [
    AvatarModule,
    ButtonModule,
    CardModule,
    DialogModule,
    FileUploadModule,
    FloatLabelModule,
    FormField,
    FormRoot,
    InputPasswordModule,
    InputTextModule,
  ],
  selector: 'personal-info',
  host: {
    class: 'block p-4',
  },
  templateUrl: './info.html',
})
export class PersonalInfoComponent extends ComponentBase implements OnDestroy {
  readonly auth = inject(AuthService);
  readonly users = inject(UserService);
  readonly forms = inject(FormsService);
  private readonly passwords = inject(PasswordResetProxy);

  readonly user = this.auth.currentUser;
  readonly preview = signal<string | undefined>(undefined);
  private previewUrl?: string;
  readonly avatar = computed(() => {
    const preview = this.preview();
    return preview
      ? { image: preview, label: undefined }
      : this.users.avatar(this.user() ?? undefined);
  });

  readonly passwordVisible = signal(false);
  readonly passwordModel = signal<PasswordForm>(emptyPasswordForm());
  readonly passwordForm = form(
    this.passwordModel,
    (path) => {
      forms.validate.required(path.currentPassword, users.dict.currentPassword);
      forms.validate.required(path.newPassword, users.dict.newPassword);
      minLength(path.newPassword, 8, {
        message: identities.warn.passwordLength,
      });
      forms.validate.required(path.confirmPassword, users.dict.confirmPassword);
      validate(path.confirmPassword, ({ value }) =>
        value() === this.passwordModel().newPassword
          ? undefined
          : {
              kind: 'passwordMismatch',
              message: users.warn.passwordMismatch,
            },
      );
    },
    {
      submission: {
        action: async (field) => {
          try {
            const { currentPassword, newPassword } = field().value();
            await this.passwords.change({ currentPassword, newPassword });
            await this.message.success(users.dict.passwordChanged);
            this.hidePassword();
          } catch (error) {
            await this.handle(error);
          }
        },
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );

  constructor() {
    super();
    this.error({
      [errors.account.invalidPassword.code]: users.warn.passwordIncorrect,
    });
  }

  selectAvatar(event: FileSelectEvent) {
    const file = event.currentFiles[0];
    if (!file) return;
    this.releasePreview();
    this.previewUrl = URL.createObjectURL(file);
    this.preview.set(this.previewUrl);
  }

  showPassword() {
    this.passwordModel.set(emptyPasswordForm());
    this.passwordVisible.set(true);
  }

  hidePassword() {
    this.passwordVisible.set(false);
    this.passwordModel.set(emptyPasswordForm());
  }

  ngOnDestroy() {
    this.releasePreview();
  }

  private releasePreview() {
    if (!this.previewUrl) return;
    URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = undefined;
  }
}

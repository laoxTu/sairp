import { KeyValuePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  pattern,
  required,
} from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { LabelModule } from 'primeng/label';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { RoleUpdateDto } from '@g/dtos.js';
import { RoleProxy } from '@g/web/proxy.js';
import { PermissionGroup } from '@g/web/types.js';

interface RoleUpdateView extends Omit<RoleUpdateDto, 'grants'> {
  grants: Record<string, boolean | undefined>;
}

function defaultValue(): RoleUpdateView {
  return {
    code: '',
    name: '',
    grants: {},
  };
}

function nextGrant(value: boolean | undefined) {
  switch (value) {
    case true:
      return false;
    case false:
      return undefined;
    default:
      return true;
  }
}

@Component({
  imports: [
    KeyValuePipe,
    FormField,
    FormRoot,
    LabelModule,
    FloatLabelModule,
    InputTextModule,
    CheckboxModule,
    ButtonModule,
  ],
  host: {
    class: 'size-full',
  },
  selector: 'role-update',
  templateUrl: `./update.html`,
})
export class RoleUpdateComponent extends ComponentBase {
  protected readonly forms = inject(FormsService);
  protected readonly roles = inject(RoleProxy);
  permissions = input.required<Record<string, PermissionGroup>>();
  id = input.required<string>();
  submit = input.required<(id: string, dto: RoleUpdateDto) => Promise<void>>();
  constructor() {
    super();
    effect(async () => {
      const id = this.id();

      try {
        const role = await this.roles.get(id);
        this.entity.set({
          ...role,
          grants: Object.fromEntries(
            role.grants?.map((u) => [u.code, u.active]) ?? [],
          ),
        });
      } catch (err) {
        await this.handle(err);
      }
    });
  }

  protected readonly entity = signal<RoleUpdateView>(defaultValue());

  protected grant(key: string) {
    this.entity.update((entity) => {
      const grants = entity.grants;
      return {
        ...entity,
        grants: {
          ...grants,
          [key]: nextGrant(grants[key]),
        },
      };
    });
  }

  protected readonly form = form(
    this.entity,
    (path) => {
      required(path.code, {
        message: $localize`:@@warn-code_required:必须输入编码。`,
      });
      required(path.name, {
        message: $localize`:@@warn-name_required:必须输入名称。`,
      });
      pattern(path.code, /^[a-zA-Z0-9_]+$/, {
        message: $localize`:@@warn-code_invalid:编码只能包含字母、数字和下划线。`,
      });
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(this.id(), {
              ...entity,
              grants: Object.entries(entity.grants)
                .filter((u) => u[1] !== undefined)
                .map((u) => ({
                  code: u[0],
                  active: u[1],
                })),
            });
            await this.message.success(
              $localize`:@@info-update_success-1:成功更新${$localize`:@@role-1:角色[${entity.name}:role:]`}:item:`,
            );
          } catch (err) {
            await this.handle(err);
          }
        },
        // A rejected submit should show the messages under the fields.
        onInvalid: (field) => field().markAsTouched(),
      },
    },
  );
}

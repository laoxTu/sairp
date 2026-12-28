import { Component, inject, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';

import { ModelProxy } from '@/agents/models/web/proxy.js';
import { ComponentBase, Pagination } from '@/generals/web/components.js';
import { generals, models } from '@/generated/web/i18n.js';
import {
  ModelCreateDto,
  ModelListDto,
  ModelRequestDto,
  ModelUpdateDto,
} from '@g/dtos.js';

import { ModelCreateComponent } from './create.js';
import { ModelUpdateComponent } from './update.js';

type ModelRequestView = Omit<ModelRequestDto, 'skip' | 'count'> & {
  filter: string;
};

function defaultRequest(): ModelRequestView {
  return {
    filter: '',
  };
}

@Component({
  imports: [
    AvatarModule,
    PaginatorModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputTextModule,
    FormField,
    FormRoot,
    ButtonModule,
    ContextMenuModule,
    ModelCreateComponent,
    ModelUpdateComponent,
  ],
  selector: 'sign-up',
  host: {
    class: 'self-center flex-1 flex flex-col w-full gap-8 p-3',
  },
  styleUrls: ['./page.css'],
  templateUrl: './page.html',
})
export class ModelManagePage extends ComponentBase {
  protected readonly colcount = 5;
  protected readonly proxy = inject(ModelProxy);
  protected readonly list = new Pagination<ModelListDto, ModelRequestDto>(
    (request) => this.proxy.list(request),
    {
      count: this.colcount * 5,
      skip: 0,
    },
  );
  protected contextmenu = viewChild<ContextMenu>('ucm');
  protected createRef = viewChild(ModelCreateComponent);
  protected updateRef = viewChild(ModelUpdateComponent);
  protected menus: MenuItem[] = [];

  onContextMenu(event: Event, model: ModelListDto) {
    this.menus = [
      {
        label: generals.dict.update,
        icon: 'pi pi-pen-to-square',
        command: () => this.prepareUpdate(model),
      },
      {
        label: generals.dict.delete,
        icon: 'pi pi-trash',
        linkClass: 'text-red-500! dark:text-red-400!',
        iconClass: 'text-red-500! dark:text-red-400!',
        command: () => this.delete(model),
      },
    ];
    this.contextmenu()!.show(event);
  }

  protected readonly request = signal<ModelRequestView>(defaultRequest());

  protected readonly form = form(this.request, () => {}, {
    submission: {
      action: async (field) => {
        this.list.update(field().value());
      },
      // A rejected submit should show the messages under the fields.
      onInvalid: (field) => field().markAsTouched(),
    },
  });

  protected create = async (model: ModelCreateDto) => {
    await this.proxy.create(model);
    this.list.update({});
  };

  protected async prepareUpdate(dto: ModelListDto) {
    try {
      const model = await this.proxy.get(dto.id);
      this.updateRef()?.show(dto.id, model);
    } catch (err) {
      await this.handle(err);
    }
  }

  protected update = async (id: string, model: ModelUpdateDto) => {
    await this.proxy.update(id, model);
    this.list.update({});
  };

  protected delete = async (model: ModelListDto) => {
    try {
      if (
        await this.message.confirm(
          generals.confirm.delete(models.name(model)),
          {
            icon: 'pi pi-trash',
          },
        )
      ) {
        await this.proxy.delete(model.id);
        this.list.update({});
        await this.message.success(generals.success.delete(models.name(model)));
      }
    } catch (err) {
      await this.handle(err);
    }
  };
}

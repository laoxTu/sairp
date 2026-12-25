import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputGroup } from 'primeng/inputgroup';
import { InputGroupAddon } from 'primeng/inputgroupaddon';
import { InputTagsModule } from 'primeng/inputtags';
import { InputTextModule } from 'primeng/inputtext';
import { Scroller } from 'primeng/scroller';
import { TagModule } from 'primeng/tag';

import { PresetListDto, PresetRequestDto } from '@/agents/presets/dto.js';
import { PresetProxy } from '@/agents/presets/web/proxy.js';
import { PresetSpaceService } from '@/agents/presets/web/service.js';
import {
  ComponentBase,
  FormsService,
  Virtualization,
} from '@/generals/web/components.js';
import { AuthService } from '@/identities/auth/web/index.js';

type PresetRequestView = Omit<PresetRequestDto, 'skip' | 'count'> & {
  filter: string;
};
function defaultRequest(): PresetRequestView {
  return {
    filter: '',
    createdBy: '',
    tags: [],
  };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    FloatLabelModule,
    InputTextModule,
    InputTagsModule,
    ButtonModule,
    InputGroup,
    InputGroupAddon,
    Scroller,
    TagModule,
  ],
  selector: 'preset-open-list',
  templateUrl: `./list.html`,
})
export class PresetListComponent extends ComponentBase {
  readonly service = inject(PresetSpaceService);
  readonly proxy = inject(PresetProxy);
  readonly forms = inject(FormsService);
  readonly auth = inject(AuthService);
  readonly list = new Virtualization<PresetListDto, PresetRequestDto>(
    async (request) => {
      const user = await this.auth.currentUserAsync();
      return this.proxy.list({ ...request, createdBy: user?.id });
    },
  );
  visible = signal(false);

  open() {
    this.request.set(defaultRequest());
    this.list.refresh();
    this.visible.set(true);
  }

  hide() {
    this.visible.set(false);
  }

  protected readonly request = signal<PresetRequestView>(defaultRequest());

  protected readonly form = form(this.request, () => {}, {
    submission: {
      action: async (field) => {
        this.list.update(field().value());
      },
      // A rejected submit should show the messages under the fields.
      onInvalid: (field) => field().markAsTouched(),
    },
  });

  async onClick(dto: PresetListDto) {
    try {
      await this.service.loadPreset(dto.id);
      this.hide();
    } catch (err) {
      await this.handle(err);
    }
  }
}

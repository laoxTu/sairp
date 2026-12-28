import { Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';

import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { generals } from '@/generals/web/i18n.js';
import { SpaceEditorFieldComponent } from '@/spaces/web/components/field.js';
import { ItemDescriptor } from '@/spaces/web/trees/types.js';

import { SpaceEditorMember, SpaceEditorWindow } from './types.js';

export interface DefaultEditorContent {
  language: string;
  content: string;
}

@Component({
  selector: 'space-editor-default',
  templateUrl: `./default.html`,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [
    FloatLabel,
    SelectModule,
    TextareaModule,
    InputGroupModule,
    InputGroupAddonModule,
    FormsModule,
    SpaceEditorFieldComponent,
  ],
})
export class SpaceDefaultEditorComponent extends ComponentBase {
  readonly forms = inject(FormsService);
  readonly member = input.required<SpaceEditorMember>();
  readonly window = input.required<SpaceEditorWindow>();

  readonly languages: string[] = ['plaintext', 'markdown'];

  readonly language = computed(() => this.member().item.getField('language'));
}

export const defaultEditor: ItemDescriptor<DefaultEditorContent> = {
  name: generals.dict.file,
  fields: {
    content: {
      name: generals.dict.content,
      options: (item) => ({
        language: item.content['language'],
      }),
    },
  },
  component: SpaceDefaultEditorComponent,
  default: {
    language: 'plaintext',
    content: '',
  },
};

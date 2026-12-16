import { Component, computed, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceEditorButtonComponent } from '@/spaces/web/components/editor-button.js';
import { createAccessor } from '@/spaces/web/trees/types.js';

import {
  ItemTypeDescriptor,
  SpaceEditorMember,
  SpaceEditorWindow,
} from './types.js';

export interface DefaultEditorContent {
  language: string;
  content: string;
}

@Component({
  selector: 'space-editor-default',
  templateUrl: `./default.html`,
  imports: [
    FloatLabel,
    SelectModule,
    TextareaModule,
    InputGroupModule,
    InputGroupAddonModule,
    FormsModule,
    SpaceEditorButtonComponent,
  ],
})
export class SpaceDefaultEditorComponent extends ComponentBase {
  readonly member = input.required<SpaceEditorMember>();
  readonly window = input.required<SpaceEditorWindow>();

  readonly languages: string[] = ['plaintext', 'markdown'];

  readonly language = computed(() =>
    createAccessor(this.member().item, 'language'),
  );

  readonly content = computed(() =>
    createAccessor(this.member().item, 'content'),
  );
}

export const defaultEditor: ItemTypeDescriptor<DefaultEditorContent> = {
  name: '文件',
  fields: {
    content: {
      name: '内容',
      options: (item) => ({
        language: item.content.language,
      }),
    },
  },
  component: SpaceDefaultEditorComponent,
  default: {
    language: 'plaintext',
    content: '',
  },
};

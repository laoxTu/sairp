import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { SelectModule } from 'primeng/select';
import { Textarea, TextareaModule } from 'primeng/textarea';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceEditorMember, SpaceEditorWindow } from '@/spaces/web/types.js';

@Component({
  selector: 'editor-field',
  templateUrl: './field.html',
  styleUrls: ['./field.css'],
  host: {
    '[hidden]': 'exists()',
  },
  imports: [
    FloatLabel,
    ReactiveFormsModule,
    Textarea,
    SelectModule,
    TextareaModule,
    InputGroupModule,
    InputGroupAddonModule,
    FormsModule,
  ],
})
export class SpaceEditorFieldComponent extends ComponentBase {
  readonly window = input.required<SpaceEditorWindow>();
  readonly member = input.required<SpaceEditorMember>();
  readonly key = input.required<string>();
  readonly label = input.required<string>();

  readonly textarea =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('textarea');
  constructor() {
    super();
    effect((onCleanup) => {
      const el = this.textarea().nativeElement;
      let resizing = false;
      const onPointerDown = () => {
        resizing = true;
      };
      const onPointerUp = () => {
        if (!resizing) return;

        resizing = false;
        this.height().value = el.offsetHeight;
        console.debug('resize', el.offsetHeight);
      };
      el.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', onPointerUp);

      onCleanup(() => {
        el.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
      });
    });
  }

  readonly accessor = computed(() => this.member().item.getField(this.key()));
  readonly height = computed(() => {
    return this.member().item.getMeta<number>(this.key(), 'height');
  });
  readonly id = computed(() => {
    return `${this.window().id}:${this.key()}`;
  });
  readonly exists = computed(() => {
    const views = this.member().item.fields();
    const key = this.key();
    return key && views[key];
  });
  async onClick() {
    if (this.exists()) {
      this.member().item.delete(this.key());
    } else {
      this.member().item.create(this.key());
    }
  }
}

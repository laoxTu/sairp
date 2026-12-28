import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';

import {
  Assistant,
  AssistantProvider,
  AssistantProviderContext,
} from '@/agents/models/web/assistant.js';
import { models } from '@/agents/models/web/i18n.js';
import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals } from '@/generated/web/i18n.js';
import { ModelCreateDto } from '@g/dtos.js';

const fc = forms.restrict<ModelCreateDto>()(
  ['config', 'secret', 'name', 'provider'],
  {
    config: {},
    secret: '',
    name: '',
    provider: '',
  },
);

@Component({
  imports: [
    FormField,
    FormRoot,
    DialogModule,
    FloatLabelModule,
    IconFieldModule,
    InputTextModule,
    InputPasswordModule,
    InputIconModule,
    TagModule,
    ButtonModule,
    ProgressBarModule,
    SelectModule,
    NgComponentOutlet,
    FormsModule,
  ],
  selector: 'model-create',
  templateUrl: `./create.html`,
})
export class ModelCreateComponent extends ComponentBase implements OnInit {
  readonly assistantProvider = inject(AssistantProvider);
  readonly forms = inject(FormsService);
  readonly submit = input.required<(dto: ModelCreateDto) => Promise<void>>();
  readonly context = signal<AssistantProviderContext | null>(null);
  readonly entity = signal(fc.default());
  readonly assistant = signal<[string, Assistant] | null>(null);

  readonly assistants = computed(() => {
    const context = this.context();
    return context ? [...context.providers] : [];
  });

  visible = signal(false);

  async ngOnInit() {
    this.context.set(await this.assistantProvider.context);
  }

  get provider() {
    return this.assistant();
  }
  set provider(value) {
    this.form.provider().value.set(value?.[0] ?? '');
    this.assistant.set(value);
  }

  hide() {
    return this.visible.set(false);
  }

  show() {
    this.entity.set(fc.default());
    this.form().reset();
    return this.visible.set(true);
  }

  readonly form = form(
    this.entity,
    (path) => {
      forms.validate.required(path.name, generals.dict.name);
      forms.validate.required(path.secret, models.dict.secret);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(fc.mapBtoa(entity));
            await this.message.success(
              generals.success.create(models.name(entity)),
            );
            this.hide();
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

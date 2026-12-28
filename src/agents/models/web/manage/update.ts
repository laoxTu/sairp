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
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputPasswordModule } from 'primeng/inputpassword';
import { InputTextModule } from 'primeng/inputtext';
import { LabelModule } from 'primeng/label';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';

import {
  Assistant,
  AssistantProvider,
  AssistantProviderContext,
} from '@/agents/models/web/assistant.js';
import { ComponentBase, FormsService } from '@/generals/web/components.js';
import { forms } from '@/generals/web/utils.js';
import { generals, models } from '@/generated/web/i18n.js';
import { ModelDto, ModelUpdateDto } from '@g/dtos.js';

const fc = forms.restrict<ModelUpdateDto>()(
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
    TabsModule,
    LabelModule,
    FloatLabelModule,
    IconFieldModule,
    InputTextModule,
    InputPasswordModule,
    InputIconModule,
    CheckboxModule,
    TagModule,
    ButtonModule,
    ProgressBarModule,
    NgComponentOutlet,
    SelectModule,
    FormsModule,
  ],
  selector: 'model-update',
  templateUrl: `./update.html`,
})
export class ModelUpdateComponent extends ComponentBase implements OnInit {
  readonly assistantProvider = inject(AssistantProvider);
  readonly forms = inject(FormsService);
  readonly submit =
    input.required<(id: string, dto: ModelUpdateDto) => Promise<void>>();

  readonly entity = signal(fc.default());
  readonly assistant = signal<[string, Assistant] | null>(null);
  readonly context = signal<AssistantProviderContext | null>(null);

  visible = signal(false);
  id = '';

  readonly assistants = computed(() => {
    const context = this.context();
    return context ? [...context.providers] : [];
  });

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
    this.visible.set(false);
  }

  show(id: string, { provider, ...entity }: ModelDto) {
    this.id = id;
    this.visible.set(true);
    this.entity.set(fc.mapAtob(entity));
    const assistant = provider ? this.context()?.providers.get(provider) : null;
    this.provider = provider && assistant ? [provider, assistant] : null;
  }

  readonly form = form(
    this.entity,
    (path) => {
      forms.validate.required(path.name, generals.dict.name);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const entity = field().value();
            await this.submit()(this.id, fc.mapBtoa(entity, ['secret']));
            await this.message.success(
              generals.success.update(models.name(entity)),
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

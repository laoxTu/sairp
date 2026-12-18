import { Component } from '@angular/core';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceComponent } from '@/spaces/web/comp.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';

import { PresetSpaceService } from '../service.js';

@Component({
  templateUrl: `./comp.html`,
  styleUrls: ['./comp.css'],
  imports: [SpaceComponent],
  providers: [
    PresetSpaceService,
    {
      provide: SPACE_CONTEXT_SERVICE,
      useExisting: PresetSpaceService,
    },
  ],
})
export class PresetEditor extends ComponentBase {}

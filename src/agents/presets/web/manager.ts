import {
  createEnvironmentInjector,
  EnvironmentInjector,
  Injectable,
} from '@angular/core';

import { PresetSpaceService } from '@/agents/presets/web/service.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';

interface PresetSpaceEntry {
  injector: EnvironmentInjector;
  service: PresetSpaceService;
}

@Injectable({ providedIn: 'root' })
export class PresetSpaceManager {
  private readonly entries = new Map<string, PresetSpaceEntry>();

  getOrCreate(id: string, parent: EnvironmentInjector): PresetSpaceService {
    let entry = this.entries.get(id);

    if (!entry) {
      const injector = createEnvironmentInjector(
        [
          PresetSpaceService,
          {
            provide: SPACE_CONTEXT_SERVICE,
            useExisting: PresetSpaceService,
          },
        ],
        parent,
      );

      entry = {
        injector,
        service: injector.get(PresetSpaceService),
      };

      this.entries.set(id, entry);
    }

    return entry.service;
  }

  delete(id: string): void {
    const entry = this.entries.get(id);

    if (!entry) return;

    entry.injector.destroy();
    this.entries.delete(id);
  }
}

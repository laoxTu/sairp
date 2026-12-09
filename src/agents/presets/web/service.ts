import { Injectable } from '@angular/core';

import { SpaceService, SpaceView } from '@/agents/spaces/web/service.js';
import { SpaceContext, SpaceItemContent } from '@/agents/spaces/web/views.js';

@Injectable()
export class PresetSpaceService extends SpaceService {
  _context = new SpaceContext();

  constructor() {
    super();
    const a = this.context.createFolder(this.context.root, 'a');
    const f = this.context.createFolder(a, 'f');
    const g = this.context.createItem(
      a,
      'g',
      new SpaceItemContent(() => Promise.resolve({}), 'pi pi-code'),
    );
    const h = this.context.createItem(
      a,
      'h',
      new SpaceItemContent(
        () => Promise.resolve({}),
        `pi before:text-xs before:content-['TS']`,
      ),
    );
    this.context.createFolder(this.context.root, 'b');
    this.context.createFolder(this.context.root, 'c');
    this.context.createFolder(this.context.root, 'd');
    this.context.createFolder(this.context.root, 'e');
  }
  get context(): SpaceContext {
    return this._context;
  }

  _view!: () => SpaceView;

  get view(): SpaceView {
    return this._view();
  }
}

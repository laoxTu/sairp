import { Injectable } from '@angular/core';

import { SpaceService } from '@/spaces/web/service.js';
import {
  SpaceEditorMemberDesc,
  SpaceTreeFolder,
  SpaceTreeMember,
} from '@/spaces/web/types.js';

@Injectable()
export class PresetSpaceService extends SpaceService {
  getEditor(member: SpaceTreeMember): SpaceEditorMemberDesc {
    throw new Error('Method not implemented.');
  }
  constructor() {
    super();
    const root = new SpaceTreeFolder('', undefined!);
    this.folder.set(root);
    const a = root.createFolder('a');
    const f = a.createFolder('f');
    const g = a.createMember('g', () =>
      Promise.resolve({
        desc: [],
        content: {},
      }),
    );
    const h = a.createMember('h', () =>
      Promise.resolve({
        desc: [],
        content: {},
      }),
    );
    root.createFolder('b');
    root.createFolder('c');
    root.createFolder('d');
    root.createFolder('e');
  }
}

import { ModelManagePage } from '@/agents/models/web/manage/page.js';
import { RouteConfigureContext } from '@/generals/web/router.js';
import { AuthGrad } from '@/identities/auth/web/guard.js';

import { PresetEditor } from '../presets/web/editor/comp.js';

export default function (ctx: RouteConfigureContext) {
  ctx.root.push({
    path: 'preset',
    component: PresetEditor,
    canActivate: [AuthGrad],
  });
  ctx.personal.children?.push({
    path: 'model',
    component: ModelManagePage,
    canActivate: [AuthGrad],
  });
}

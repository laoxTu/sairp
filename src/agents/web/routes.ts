import { RouteConfigureContext } from '@/generals/web/router.js';

import { PresetEditor } from '../presets/web/editor/comp.js';

export default function (ctx: RouteConfigureContext) {
  ctx.layouts.blank.children?.push({
    path: 'preset',
    component: PresetEditor,
  });
}

import { provideRouter as provide, Routes } from '@angular/router';

import { RouteConfigureContext } from '@/generals/web/router.js';
import config from '@g/web/routes';

export function provideRouter() {
  const context: RouteConfigureContext = {
    root: [],
    main: undefined!,
    console: undefined!,
  };
  config(context);
  return provide(Object.values(context.root) as Routes);
}

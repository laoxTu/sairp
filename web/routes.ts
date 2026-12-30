import { provideRouter as provide } from '@angular/router';

import { RouteConfigureContext } from '@/generals/web/router.js';
import config from '@g/web/routes';

export function provideRouter() {
  const context: RouteConfigureContext = {
    root: [],
    main: undefined!,
    console: undefined!,
    personal: undefined!,
  };
  config(context);
  return provide(context.root);
}

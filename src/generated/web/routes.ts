import { RouteConfigureContext } from '@/generals/web/router.js';

import general from '@/generals/web/routes.js';
import agent from '@/agents/web/routes.js';
import identity from '@/identities/web/routes.js';

export default function (context: RouteConfigureContext) {
  general(context);
  agent(context);
  identity(context);
}
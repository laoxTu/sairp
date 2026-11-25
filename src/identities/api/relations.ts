import { defineRelations } from 'drizzle-orm';

import * as schemas from './schemas.js';

export default defineRelations(schemas, (r) => ({
  user: {
    roles: r.many.role({
      from: r.user.id.through(r.userRole.uid),
      to: r.role.id.through(r.userRole.rid),
    }),
  },
  role: {
    users: r.many.user({
      from: r.role.id.through(r.userRole.rid),
      to: r.user.id.through(r.userRole.uid),
    }),
    grants: r.many.grant(),
  },
  grant: {
    role: r.one.role({
      from: r.grant.rid,
      to: r.role.id,
    }),
  },
}));

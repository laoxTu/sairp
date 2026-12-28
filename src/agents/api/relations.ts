import { defineRelations } from 'drizzle-orm';

import * as schemas from './schemas.js';

export default defineRelations(schemas, (r) => ({
  preset: {
    refs: r.many.publish({
      from: r.preset.id.through(r.presetRef.sid),
      to: r.publish.id.through(r.presetRef.tid),
    }),
    items: r.many.presetItem(),
  },
  presetItem: {
    master: r.one.preset({
      from: r.presetItem.pid,
      to: r.preset.id,
    }),
  },
  publish: {
    refs: r.many.publish({
      from: r.publish.id.through(r.publishRef.sid),
      to: r.publish.id.through(r.publishRef.tid),
    }),
    items: r.many.publishItem(),
  },
  publishItem: {
    master: r.one.publish({
      from: r.publishItem.pid,
      to: r.publish.id,
    }),
  },
  model: {},
}));

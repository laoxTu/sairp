import { jsonb, text } from 'drizzle-orm/pg-core';

export const sEntry = {
  path: text().notNull(), // 路径
  type: text().notNull(), // 类型
  desc: jsonb().notNull(), // 描述数据，数据中的内容的导出信息
  data: jsonb().notNull(), // 数据，描述数据，内容不一定是数据本身，可能是描述符，例如图片是图片地址
};

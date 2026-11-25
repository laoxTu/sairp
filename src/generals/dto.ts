import z from 'zod';

export interface Entity {
  id: string;
}

export const pagedRequestSchema = z.object({
  skip: z.number().min(0).default(0),
  count: z.number().min(1).max(1000).default(20),
});

export type PagedRequest = z.infer<typeof pagedRequestSchema>;

export interface PagedResult<T = any> {
  items: T[];
  total: number;
}

// The delete route's schema.
import { z } from 'zod';
import { BooleanQuerySchema } from '../../../lib/queryParams.ts';

// `force=true` removes the funko from every collection first; without it a funko in a collection answers 409.
export const DeleteFunkoQuerySchema = z.object({
  force: BooleanQuerySchema.default(false),
});

export type DeleteFunkoQuery = z.infer<typeof DeleteFunkoQuerySchema>;

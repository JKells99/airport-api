import { z } from 'zod';

export const CreateAircraftSchema = z.object({
  model: z.string().min(1),
  manufacturer: z.string().length(30).toUpperCase(),
  capacity: z.number().min(1),
  range: z.number().min(1),
});

export type CreateAircraftDto = z.infer<typeof CreateAircraftSchema>;
import { z } from 'zod';

export const CreateGateSchema = z.object({
  name: z.string().min(1),
  airportId: z.number().int().positive(),
});

export type CreateGateDto = z.infer<typeof CreateGateSchema>;
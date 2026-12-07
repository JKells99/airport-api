import { z } from 'zod';

export const CreateAirportSchema = z.object({
  name: z.string().min(1),
  code: z.string().length(3).toUpperCase(),
  country: z.string().min(1),
  cityId: z.number().int().positive(),
});

export type CreateAirportDto = z.infer<typeof CreateAirportSchema>;

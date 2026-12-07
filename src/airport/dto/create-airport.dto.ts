import { z } from 'zod';

export const CreateAirportSchema = z.object({
  name: z.string().min(1),
  code: z.string().length(3).toUpperCase(),
  city: z.string().min(1),
  country: z.string().min(1),
});

export type CreateAirportDto = z.infer<typeof CreateAirportSchema>;

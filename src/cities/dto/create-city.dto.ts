import { z } from 'zod';

export const CreateCitySchema = z.object({
  name: z.string().min(1),
  provinceOrState: z.string().min(1),
  country: z.string().min(1),
  population: z.number().int().nonnegative(),
});

export type CreateCityDto = z.infer<typeof CreateCitySchema>;

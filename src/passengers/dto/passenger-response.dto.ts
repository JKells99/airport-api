import { z } from 'zod';
export const PassengerResponseSchema = z.object({
  id: z.number().int().positive(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
 
});


export type PassengerResponseDto = z.infer<typeof PassengerResponseSchema>;
import {z} from 'zod';

export const CreatePassengerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phoneNumber: z.string().min(10).max(15),
});

export type CreatePassengerDto = z.infer<typeof CreatePassengerSchema>;

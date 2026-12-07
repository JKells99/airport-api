import { CreatePassengerSchema, type CreatePassengerDto } from './create-passenger.dto.js';

export const UpdatePassengerSchema = CreatePassengerSchema.partial();

export type UpdatePassengerDto = Partial<CreatePassengerDto>;

import { CreateAirportSchema } from './create-airport.dto.js';

export const UpdateAirportSchema = CreateAirportSchema.partial();

export type UpdateAirportDto = Partial<import('./create-airport.dto.js').CreateAirportDto>;

import { CreateCitySchema, type CreateCityDto } from './create-city.dto.js';

export const UpdateCitySchema = CreateCitySchema.partial();

export type UpdateCityDto = Partial<CreateCityDto>;

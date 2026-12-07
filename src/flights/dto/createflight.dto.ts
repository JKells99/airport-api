import {z} from 'zod';

export const CreateFlightSchema = z.object({
  flightNumber: z.string().min(1),
  departureTime: z.string().min(1),
  arrivalTime: z.string().min(1),
  departureAirportId: z.number().int().positive(),
  arrivalAirportId: z.number().int().positive(),
  aircraftId: z.number().int().positive(),
  departureGateId: z.number().int().positive(),
  arrivalGateId: z.number().int().positive(),
});

export type CreateFlightDto = z.infer<typeof CreateFlightSchema>;
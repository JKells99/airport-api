import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { FlightsService } from './flights.service.js';

describe('FlightsService', () => {
  let service: FlightsService;
  let mockRelationBuilder: { add: ReturnType<typeof vi.fn> };
  let mockQueryBuilder: { relation: ReturnType<typeof vi.fn>; of: ReturnType<typeof vi.fn> };
  let flightsRepo: any;

  beforeEach(() => {
    mockRelationBuilder = { add: vi.fn().mockResolvedValue(undefined) };
    mockQueryBuilder = {
      relation: vi.fn().mockReturnThis(),
      of: vi.fn().mockReturnValue(mockRelationBuilder),
    };
    flightsRepo = { createQueryBuilder: vi.fn().mockReturnValue(mockQueryBuilder) };

    service = new FlightsService(
      flightsRepo as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );
  });

  describe('addPassenger', () => {
    it('should add a passenger to a flight', async () => {
      await service.addPassenger(1, 42);

      expect(mockQueryBuilder.relation).toHaveBeenCalledWith(expect.anything(), 'passengers');
      expect(mockQueryBuilder.of).toHaveBeenCalledWith(1);
      expect(mockRelationBuilder.add).toHaveBeenCalledWith(42);
    });

    it('should throw BadRequestException when passengerId is 0', () => {
      expect(() => service.addPassenger(1, 0)).toThrow(BadRequestException);
    });
  });
});

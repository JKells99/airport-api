import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { AircraftsService } from '../../../src/aircrafts/aircrafts.service.js';
import { Aircraft } from '../../../src/aircrafts/aircraft.entity.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockAircraftRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  findOneOrFail: vi.fn(),
  findOneBy: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
});

const mockAirportRepo = () => ({
  findOneBy: vi.fn(),
});

describe('AircraftsService', () => {
  let service: AircraftsService;
  let aircraftRepo: ReturnType<typeof mockAircraftRepo>;
  let airportRepo: ReturnType<typeof mockAirportRepo>;

  beforeEach(async () => {
    aircraftRepo = mockAircraftRepo();
    airportRepo = mockAirportRepo();

    const module = await Test.createTestingModule({
      providers: [
        AircraftsService,
        { provide: getRepositoryToken(Aircraft), useValue: aircraftRepo },
        { provide: getRepositoryToken(Airport), useValue: airportRepo },
      ],
    }).compile();

    service = module.get(AircraftsService);
  });

  describe('findAll', () => {
    it('returns all aircraft with their airports', async () => {
      const aircraft = [{ id: 1, model: 'A320', airports: [] }];
      aircraftRepo.find.mockResolvedValue(aircraft);

      const result = await service.findAll();

      expect(result).toEqual(aircraft);
      expect(aircraftRepo.find).toHaveBeenCalledWith({ relations: { airports: true } });
    });
  });

  describe('findOne', () => {
    it('returns the aircraft when it exists', async () => {
      const aircraft = { id: 1, model: 'A320', airports: [] };
      aircraftRepo.findOneOrFail.mockResolvedValue(aircraft);

      const result = await service.findOne(1);

      expect(result).toEqual(aircraft);
      expect(aircraftRepo.findOneOrFail).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { airports: true },
      });
    });

    it('throws when the aircraft does not exist', async () => {
      aircraftRepo.findOneOrFail.mockRejectedValue(new Error());

      await expect(service.findOne(999)).rejects.toThrow('Aircraft not found');
    });
  });

  describe('addAirportToAircraft', () => {
    it('adds an airport to the aircraft', async () => {
      const airport = { id: 2, name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' };
      const aircraft = { id: 1, model: 'A320', airports: [] as any[] };
      const saved = { ...aircraft, airports: [airport] };

      aircraftRepo.findOne.mockResolvedValue(aircraft);
      airportRepo.findOneBy.mockResolvedValue(airport);
      aircraftRepo.save.mockResolvedValue(saved);

      const result = await service.addAirportToAircraft(1, 2);

      expect(result).toEqual(saved);
      expect(aircraft.airports).toContain(airport);
    });

    it('throws NotFoundException when aircraft does not exist', async () => {
      aircraftRepo.findOne.mockResolvedValue(null);

      await expect(service.addAirportToAircraft(999, 1)).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when airport does not exist', async () => {
      aircraftRepo.findOne.mockResolvedValue({ id: 1, airports: [] });
      airportRepo.findOneBy.mockResolvedValue(null);

      await expect(service.addAirportToAircraft(1, 999)).rejects.toThrow(NotFoundException);
    });
  });
});

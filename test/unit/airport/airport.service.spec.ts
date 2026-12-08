import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { AirportService } from '../../../src/airport/airport.service.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { City } from '../../../src/cities/city.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  findOneBy: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

describe('AirportService', () => {
  let service: AirportService;
  let airportsRepo: ReturnType<typeof mockRepo>;
  let citiesRepo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    airportsRepo = mockRepo();
    citiesRepo = mockRepo();

    const module = await Test.createTestingModule({
      providers: [
        AirportService,
        { provide: getRepositoryToken(Airport), useValue: airportsRepo },
        { provide: getRepositoryToken(City), useValue: citiesRepo },
      ],
    }).compile();

    service = module.get(AirportService);
  });

  describe('findAll', () => {
    it('returns all airports', async () => {
      const airports = [{ id: 1, name: 'Heathrow', code: 'LHR', country: 'UK', city: { id: 1, name: 'London' } }];
      airportsRepo.find.mockResolvedValue(airports);

      expect(await service.findAll()).toEqual(airports);
      expect(airportsRepo.find).toHaveBeenCalledWith({ relations: { city: true, gates: true, aircraft: true, departureFlights: true, arrivalFlights: true } });
    });
  });

  describe('findOne', () => {
    it('returns the airport when it exists', async () => {
      const airport = { id: 1, name: 'Heathrow', code: 'LHR', country: 'UK', city: { id: 1, name: 'London' } };
      airportsRepo.findOne.mockResolvedValue(airport);

      expect(await service.findOne(1)).toEqual(airport);
      expect(airportsRepo.findOne).toHaveBeenCalledWith({ where: { id: 1 }, relations: { city: true, gates: true, aircraft: true, departureFlights: true, arrivalFlights: true } });
    });

    it('throws NotFoundException when not found', async () => {
      airportsRepo.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes the airport when it exists', async () => {
      airportsRepo.delete.mockResolvedValue({ affected: 1 });

      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(airportsRepo.delete).toHaveBeenCalledWith({ id: 1 });
    });

    it('throws NotFoundException when not found', async () => {
      airportsRepo.delete.mockResolvedValue({ affected: 0 });

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates and returns the airport', async () => {
      const dto = { name: 'Heathrow', code: 'LHR', country: 'UK', cityId: 1 };
      const city = { id: 1, name: 'London' };
      const entity = { id: 1, name: dto.name, code: dto.code, country: dto.country, city };
      citiesRepo.findOneBy.mockResolvedValue(city);
      airportsRepo.create.mockReturnValue(entity);
      airportsRepo.save.mockResolvedValue(entity);

      expect(await service.create(dto)).toEqual(entity);
      expect(airportsRepo.create).toHaveBeenCalledWith({ name: 'Heathrow', code: 'LHR', country: 'UK', city });
    });

    it('throws NotFoundException when city does not exist', async () => {
      const dto = { name: 'Heathrow', code: 'LHR', country: 'UK', cityId: 99 };
      citiesRepo.findOneBy.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });

    it('throws ConflictException on duplicate code', async () => {
      const dto = { name: 'Heathrow', code: 'LHR', country: 'UK', cityId: 1 };
      const city = { id: 1, name: 'London' };
      const error = Object.assign(new QueryFailedError('', [], new Error()), {
        driverError: { code: 'ER_DUP_ENTRY' },
      });
      citiesRepo.findOneBy.mockResolvedValue(city);
      airportsRepo.create.mockReturnValue(dto);
      airportsRepo.save.mockRejectedValue(error);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('updates and returns the airport', async () => {
      const existing = { id: 1, name: 'Heathrow', code: 'LHR', country: 'UK', city: { id: 1 } };
      const city = { id: 2, name: 'Toronto' };
      const saved = { ...existing, name: 'Updated', city };
      airportsRepo.findOne.mockResolvedValue(existing);
      citiesRepo.findOneBy.mockResolvedValue(city);
      airportsRepo.save.mockResolvedValue(saved);

      expect(await service.update(1, { name: 'Updated', cityId: 2 })).toEqual(saved);
    });

    it('throws NotFoundException when airport not found', async () => {
      airportsRepo.findOne.mockResolvedValue(null);

      await expect(service.update(999, { name: 'X' })).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when updating to a missing city', async () => {
      airportsRepo.findOne.mockResolvedValue({ id: 1, city: { id: 1 } });
      citiesRepo.findOneBy.mockResolvedValue(null);

      await expect(service.update(1, { cityId: 999 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('gatesForAirport', () => {
    it('returns gates for the airport', async () => {
      const gates = [{ id: 1, name: 'A1' }];
      airportsRepo.findOne.mockResolvedValue({ id: 1, gates });

      expect(await service.gatesForAirport(1)).toEqual(gates);
    });

    it('throws NotFoundException when airport not found', async () => {
      airportsRepo.findOne.mockResolvedValue(null);

      await expect(service.gatesForAirport(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('aircraftForAirport', () => {
    it('returns aircraft for the airport', async () => {
      const aircraft = [{ id: 1, model: '737' }];
      airportsRepo.findOne.mockResolvedValue({ id: 1, aircraft });

      expect(await service.aircraftForAirport(1)).toEqual(aircraft);
    });

    it('throws NotFoundException when airport not found', async () => {
      airportsRepo.findOne.mockResolvedValue(null);

      await expect(service.aircraftForAirport(999)).rejects.toThrow(NotFoundException);
    });
  });
});

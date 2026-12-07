import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { AirportService } from '../../../src/airport/airport.service.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  findOneBy: vi.fn(),
  findOneByOrFail: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

describe('AirportService', () => {
  let service: AirportService;
  let repo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    repo = mockRepo();

    const module = await Test.createTestingModule({
      providers: [
        AirportService,
        { provide: getRepositoryToken(Airport), useValue: repo },
      ],
    }).compile();

    service = module.get(AirportService);
  });

  describe('findAll', () => {
    it('returns all airports', async () => {
      const airports = [{ id: 1, name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' }];
      repo.find.mockResolvedValue(airports);

      expect(await service.findAll()).toEqual(airports);
    });
  });

  describe('findOne', () => {
    it('returns the airport when it exists', async () => {
      const airport = { id: 1, name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' };
      repo.findOneBy.mockResolvedValue(airport);

      expect(await service.findOne(1)).toEqual(airport);
      expect(repo.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('throws NotFoundException when not found', async () => {
      repo.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes the airport when it exists', async () => {
      repo.delete.mockResolvedValue({ affected: 1 });

      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(repo.delete).toHaveBeenCalledWith({ id: 1 });
    });

    it('throws NotFoundException when not found', async () => {
      repo.delete.mockResolvedValue({ affected: 0 });

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates and returns the airport', async () => {
      const dto = { name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' };
      const entity = { id: 1, ...dto };
      repo.create.mockReturnValue(entity);
      repo.save.mockResolvedValue(entity);

      expect(await service.create(dto)).toEqual(entity);
      expect(repo.create).toHaveBeenCalledWith(dto);
    });

    it('throws ConflictException on duplicate code', async () => {
      const dto = { name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' };
      const error = Object.assign(new QueryFailedError('', [], new Error()), {
        driverError: { code: 'ER_DUP_ENTRY' },
      });
      repo.create.mockReturnValue(dto);
      repo.save.mockRejectedValue(error);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('updates and returns the airport', async () => {
      const updated = { id: 1, name: 'Updated' };
      repo.update.mockResolvedValue({ affected: 1 });
      repo.findOneByOrFail.mockResolvedValue(updated);

      expect(await service.update(1, { name: 'Updated' })).toEqual(updated);
    });

    it('throws NotFoundException when not found', async () => {
      repo.update.mockResolvedValue({ affected: 0 });

      await expect(service.update(999, { name: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('gatesForAirport', () => {
    it('returns gates for the airport', async () => {
      const gates = [{ id: 1, name: 'A1' }];
      repo.findOne.mockResolvedValue({ id: 1, gates });

      expect(await service.gatesForAirport(1)).toEqual(gates);
    });

    it('throws NotFoundException when airport not found', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.gatesForAirport(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('aircraftForAirport', () => {
    it('returns aircraft for the airport', async () => {
      const aircraft = [{ id: 1, model: '737' }];
      repo.findOne.mockResolvedValue({ id: 1, aircraft });

      expect(await service.aircraftForAirport(1)).toEqual(aircraft);
    });

    it('throws NotFoundException when airport not found', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.aircraftForAirport(999)).rejects.toThrow(NotFoundException);
    });
  });
});

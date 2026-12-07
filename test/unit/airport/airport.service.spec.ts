import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { AirportService } from '../../../src/airport/airport.service.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockRepo = () => ({
  find: vi.fn(),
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
});

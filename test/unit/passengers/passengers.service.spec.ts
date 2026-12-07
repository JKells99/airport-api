import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PassengersService } from '../../../src/passengers/passengers.service.js';
import { Passenger } from '../../../src/passengers/passenger.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

describe('PassengersService', () => {
  let service: PassengersService;
  let repo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    repo = mockRepo();
    const module = await Test.createTestingModule({
      providers: [
        PassengersService,
        { provide: getRepositoryToken(Passenger), useValue: repo },
      ],
    }).compile();
    service = module.get(PassengersService);
  });

  describe('create', () => {
    it('creates a passenger and returns only id, firstName, lastName', async () => {
      const dto = { firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', phoneNumber: '1234567890' };
      const saved = { id: 1, ...dto };
      repo.create.mockReturnValue(saved);
      repo.save.mockResolvedValue(saved);

      const result = await service.create(dto);

      expect(result).toEqual({ id: 1, firstName: 'John', lastName: 'Doe' });
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('phoneNumber');
    });
  });

  describe('findAll', () => {
    it('returns all passengers', async () => {
      const passengers = [{ id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', phoneNumber: '1234567890' }];
      repo.find.mockResolvedValue(passengers);
      expect(await service.findAll()).toEqual(passengers);
    });
  });

  describe('findOne', () => {
    it('returns the passenger when found', async () => {
      const passenger = { id: 1, firstName: 'John', lastName: 'Doe' };
      repo.findOne.mockResolvedValue(passenger);
      expect(await service.findOne(1)).toEqual(passenger);
    });

    it('returns null when not found', async () => {
      repo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  describe('update', () => {
    it('updates and returns only id, firstName, lastName', async () => {
      const found = { id: 1, firstName: 'Jane', lastName: 'Doe', email: 'john@example.com', phoneNumber: '1234567890' };
      repo.update.mockResolvedValue({ affected: 1 });
      repo.findOne.mockResolvedValue(found);

      const result = await service.update(1, { firstName: 'Jane' });

      expect(result).toEqual({ id: 1, firstName: 'Jane', lastName: 'Doe' });
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('phoneNumber');
      expect(repo.update).toHaveBeenCalledWith({ id: 1 }, { firstName: 'Jane' });
    });

    it('returns null when passenger not found', async () => {
      repo.update.mockResolvedValue({ affected: 0 });
      repo.findOne.mockResolvedValue(null);
      expect(await service.update(999, { firstName: 'Jane' })).toBeNull();
    });
  });

  describe('remove', () => {
    it('deletes the passenger', async () => {
      repo.delete.mockResolvedValue({ affected: 1 });
      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(repo.delete).toHaveBeenCalledWith({ id: 1 });
    });
  });
});

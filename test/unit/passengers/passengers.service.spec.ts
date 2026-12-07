import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { PassengersService } from '../../../src/passengers/passengers.service.js';
import { Passenger } from '../../../src/passengers/passenger.entity.js';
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

describe('PassengersService', () => {
  let service: PassengersService;
  let passengersRepo: ReturnType<typeof mockRepo>;
  let citiesRepo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    passengersRepo = mockRepo();
    citiesRepo = mockRepo();
    const module = await Test.createTestingModule({
      providers: [
        PassengersService,
        { provide: getRepositoryToken(Passenger), useValue: passengersRepo },
        { provide: getRepositoryToken(City), useValue: citiesRepo },
      ],
    }).compile();
    service = module.get(PassengersService);
  });

  describe('create', () => {
    it('creates a passenger and returns only id, firstName, lastName', async () => {
      const dto = { firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', phoneNumber: '1234567890', cityId: 1 };
      const city = { id: 1, name: 'London' };
      const saved = { id: 1, firstName: 'John', lastName: 'Doe', email: dto.email, phoneNumber: dto.phoneNumber, city };
      citiesRepo.findOneBy.mockResolvedValue(city);
      passengersRepo.create.mockReturnValue(saved);
      passengersRepo.save.mockResolvedValue(saved);

      const result = await service.create(dto);

      expect(result).toEqual({ id: 1, firstName: 'John', lastName: 'Doe' });
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('phoneNumber');
      expect(passengersRepo.create).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phoneNumber: '1234567890',
        city,
      });
    });

    it('throws NotFoundException when city does not exist', async () => {
      const dto = { firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', phoneNumber: '1234567890', cityId: 999 };
      citiesRepo.findOneBy.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('returns all passengers', async () => {
      const passengers = [{ id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', phoneNumber: '1234567890' }];
      passengersRepo.find.mockResolvedValue(passengers);
      expect(await service.findAll()).toEqual(passengers);
      expect(passengersRepo.find).toHaveBeenCalledWith({ relations: { city: true } });
    });
  });

  describe('findOne', () => {
    it('returns the passenger when found', async () => {
      const passenger = { id: 1, firstName: 'John', lastName: 'Doe' };
      passengersRepo.findOne.mockResolvedValue(passenger);
      expect(await service.findOne(1)).toEqual(passenger);
    });

    it('returns null when not found', async () => {
      passengersRepo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  describe('update', () => {
    it('updates and returns only id, firstName, lastName', async () => {
      const city = { id: 2, name: 'Toronto' };
      const existing = { id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', phoneNumber: '1234567890', city: { id: 1 } };
      const saved = { ...existing, firstName: 'Jane', city };
      passengersRepo.findOne.mockResolvedValue(existing);
      citiesRepo.findOneBy.mockResolvedValue(city);
      passengersRepo.save.mockResolvedValue(saved);

      const result = await service.update(1, { firstName: 'Jane', cityId: 2 });

      expect(result).toEqual({ id: 1, firstName: 'Jane', lastName: 'Doe' });
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('phoneNumber');
    });

    it('returns null when passenger not found', async () => {
      passengersRepo.findOne.mockResolvedValue(null);
      expect(await service.update(999, { firstName: 'Jane' })).toBeNull();
    });

    it('throws NotFoundException when updating to missing city', async () => {
      passengersRepo.findOne.mockResolvedValue({ id: 1, city: { id: 1 } });
      citiesRepo.findOneBy.mockResolvedValue(null);

      await expect(service.update(1, { cityId: 999 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes the passenger', async () => {
      passengersRepo.delete.mockResolvedValue({ affected: 1 });
      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(passengersRepo.delete).toHaveBeenCalledWith({ id: 1 });
    });
  });
});

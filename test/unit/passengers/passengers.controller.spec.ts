import { Test } from '@nestjs/testing';
import { PassengersController } from '../../../src/passengers/passengers.controller.js';
import { PassengersService } from '../../../src/passengers/passengers.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockService = () => ({
  create: vi.fn(),
  findAll: vi.fn(),
  findOne: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
});

describe('PassengersController', () => {
  let controller: PassengersController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();
    const module = await Test.createTestingModule({
      controllers: [PassengersController],
      providers: [{ provide: PassengersService, useValue: service }],
    }).compile();
    controller = module.get(PassengersController);
  });

  describe('create', () => {
    it('delegates to service and returns the response DTO', async () => {
      const dto = { firstName: 'John', lastName: 'Doe', email: 'john@example.com', phoneNumber: '1234567890', cityId: 1 };
      const response = { id: 1, firstName: 'John', lastName: 'Doe' };
      service.create.mockResolvedValue(response);

      expect(await controller.create(dto)).toEqual(response);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('returns all passengers', async () => {
      const passengers = [{ id: 1, firstName: 'John', lastName: 'Doe' }];
      service.findAll.mockResolvedValue(passengers);
      expect(await controller.findAll()).toEqual(passengers);
    });
  });

  describe('findOne', () => {
    it('returns a passenger by id', async () => {
      const passenger = { id: 1, firstName: 'John', lastName: 'Doe' };
      service.findOne.mockResolvedValue(passenger);
      expect(await controller.findOne('1')).toEqual(passenger);
      expect(service.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('delegates update to service', async () => {
      const updated = { id: 1, firstName: 'Jane', lastName: 'Doe' };
      service.update.mockResolvedValue(updated);
      expect(await controller.update('1', { firstName: 'Jane' })).toEqual(updated);
      expect(service.update).toHaveBeenCalledWith(1, { firstName: 'Jane' });
    });
  });

  describe('remove', () => {
    it('delegates remove to service', async () => {
      service.remove.mockResolvedValue(undefined);
      await expect(controller.remove('1')).resolves.toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});

import { Test } from '@nestjs/testing';
import { FlightsController } from '../../../src/flights/flights.controller.js';
import { FlightsService } from '../../../src/flights/flights.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';

const mockService = () => ({
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
});

describe('FlightsController', () => {
  let controller: FlightsController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();
    const module = await Test.createTestingModule({
      controllers: [FlightsController],
      providers: [{ provide: FlightsService, useValue: service }],
    }).compile();

    controller = module.get(FlightsController);
  });

  describe('findAll', () => {
    it('returns all flights', async () => {
      const flights = [{ id: 1, flightNumber: 'BA100' }];
      service.findAll.mockResolvedValue(flights);
      expect(await controller.findAll()).toEqual(flights);
    });

    it('returns empty array when no flights', async () => {
      service.findAll.mockResolvedValue([]);
      expect(await controller.findAll()).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('returns a flight by id', async () => {
      const flight = { id: 1, flightNumber: 'BA100' };
      service.findOne.mockResolvedValue(flight);
      expect(await controller.findOne(1)).toEqual(flight);
    });

    it('returns null for non-existent id', async () => {
      service.findOne.mockResolvedValue(null);
      expect(await controller.findOne(999)).toBeNull();
    });
  });

  describe('createFlight', () => {
    const dto = {
      flightNumber: 'BA100',
      departureTime: '2027-04-10T08:00:00Z',
      arrivalTime: '2027-04-10T11:00:00Z',
      departureAirportId: 1,
      arrivalAirportId: 2,
      departureGateId: 1,
      arrivalGateId: 2,
      aircraftId: 1,
    };

    it('creates and returns a flight', async () => {
      const created = { id: 1, ...dto };
      service.create.mockResolvedValue(created);
      expect(await controller.createFlight(dto)).toEqual(created);
      expect(service.create).toHaveBeenCalledWith(dto);
    });

    it('propagates BadRequestException from service', async () => {
      service.create.mockRejectedValue(new BadRequestException('Invalid'));
      await expect(controller.createFlight(dto)).rejects.toThrow(BadRequestException);
    });
  });
});

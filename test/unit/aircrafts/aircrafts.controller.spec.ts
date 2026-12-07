import { Test } from '@nestjs/testing';
import { AircraftsController } from '../../../src/aircrafts/aircrafts.controller.js';
import { AircraftsService } from '../../../src/aircrafts/aircrafts.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockService = () => ({
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  addAirportToAircraft: vi.fn(),
});

describe('AircraftsController', () => {
  let controller: AircraftsController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();

    const module = await Test.createTestingModule({
      controllers: [AircraftsController],
      providers: [{ provide: AircraftsService, useValue: service }],
    }).compile();

    controller = module.get(AircraftsController);
  });

  it('findAll delegates to the service', async () => {
    const aircraft = [{ id: 1, model: 'A320' }];
    service.findAll.mockResolvedValue(aircraft);

    expect(await controller.findAll()).toEqual(aircraft);
  });

  it('findOne delegates to the service with the id', async () => {
    const aircraft = { id: 1, model: 'A320' };
    service.findOne.mockResolvedValue(aircraft);

    expect(await controller.findOne(1)).toEqual(aircraft);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('create delegates to the service with the dto', async () => {
    const dto = { model: 'A320', manufacturer: 'AIRBUS', capacity: 180, range: 6100 };
    const created = { id: 1, ...dto };
    service.create.mockResolvedValue(created);

    expect(await controller.create(dto)).toEqual(created);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('addAirportToAircraft delegates to the service', async () => {
    const result = { id: 1, airports: [{ id: 2 }] };
    service.addAirportToAircraft.mockResolvedValue(result);

    expect(await controller.addAirportToAircraft(1, 2)).toEqual(result);
    expect(service.addAirportToAircraft).toHaveBeenCalledWith(1, 2);
  });
});

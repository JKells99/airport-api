import { Test } from '@nestjs/testing';
import { AirportController } from '../../../src/airport/airport.controller.js';
import { AirportService } from '../../../src/airport/airport.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockService = () => ({
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  gatesForAirport: vi.fn(),
  aircraftForAirport: vi.fn(),
});

describe('AirportController', () => {
  let controller: AirportController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();

    const module = await Test.createTestingModule({
      controllers: [AirportController],
      providers: [{ provide: AirportService, useValue: service }],
    }).compile();

    controller = module.get(AirportController);
  });

  it('findAll delegates to the service', async () => {
    const airports = [{ id: 1, name: 'Heathrow' }];
    service.findAll.mockResolvedValue(airports);

    expect(await controller.findAll()).toEqual(airports);
  });

  it('create delegates to the service with the dto', async () => {
    const dto = { name: 'Heathrow', code: 'LHR', city: 'London', country: 'UK' };
    const created = { id: 1, ...dto };
    service.create.mockResolvedValue(created);

    expect(await controller.create(dto as any)).toEqual(created);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('findOne delegates to the service with the id', async () => {
    const airport = { id: 1, name: 'Heathrow' };
    service.findOne.mockResolvedValue(airport);

    expect(await controller.findOne(1)).toEqual(airport);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('update delegates to the service with id and dto', async () => {
    const dto = { name: 'Updated' };
    const updated = { id: 1, ...dto };
    service.update.mockResolvedValue(updated);

    expect(await controller.update(1, dto as any)).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(1, dto);
  });

  it('gatesForAirport delegates to the service', async () => {
    const gates = [{ id: 1, name: 'A1' }];
    service.gatesForAirport.mockResolvedValue(gates);

    expect(await controller.gatesForAirport(1)).toEqual(gates);
    expect(service.gatesForAirport).toHaveBeenCalledWith(1);
  });

  it('aircraftForAirport delegates to the service', async () => {
    const aircraft = [{ id: 1, model: '737' }];
    service.aircraftForAirport.mockResolvedValue(aircraft);

    expect(await controller.aircraftForAirport(1)).toEqual(aircraft);
    expect(service.aircraftForAirport).toHaveBeenCalledWith(1);
  });

  it('remove delegates to the service with the id', async () => {
    service.remove.mockResolvedValue(undefined);

    await controller.remove(1);

    expect(service.remove).toHaveBeenCalledWith(1);
  });
});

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

  it('remove delegates to the service with the id', async () => {
    service.remove.mockResolvedValue(undefined);

    await controller.remove(1);

    expect(service.remove).toHaveBeenCalledWith(1);
  });
});

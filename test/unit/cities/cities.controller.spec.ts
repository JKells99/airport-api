import { Test } from '@nestjs/testing';
import { CitiesController } from '../../../src/cities/cities.controller.js';
import { CitiesService } from '../../../src/cities/cities.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockService = () => ({
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  airportsForCity: vi.fn(),
  passengersForCity: vi.fn(),
});

describe('CitiesController', () => {
  let controller: CitiesController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();
    const module = await Test.createTestingModule({
      controllers: [CitiesController],
      providers: [{ provide: CitiesService, useValue: service }],
    }).compile();
    controller = module.get(CitiesController);
  });

  it('findAll delegates to service', async () => {
    const cities = [{ id: 1, name: 'Toronto' }];
    service.findAll.mockResolvedValue(cities);
    expect(await controller.findAll()).toEqual(cities);
  });

  it('findOne delegates to service', async () => {
    const city = { id: 1, name: 'Toronto' };
    service.findOne.mockResolvedValue(city);
    expect(await controller.findOne(1)).toEqual(city);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('create delegates to service', async () => {
    const dto = { name: 'Toronto', provinceOrState: 'Ontario', country: 'Canada', population: 3000000 };
    const created = { id: 1, ...dto };
    service.create.mockResolvedValue(created);
    expect(await controller.create(dto)).toEqual(created);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('update delegates to service', async () => {
    const updated = { id: 1, name: 'Updated' };
    service.update.mockResolvedValue(updated);
    expect(await controller.update(1, { name: 'Updated' })).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(1, { name: 'Updated' });
  });

  it('remove delegates to service', async () => {
    service.remove.mockResolvedValue(undefined);
    await controller.remove(1);
    expect(service.remove).toHaveBeenCalledWith(1);
  });

  it('airportsForCity delegates to service', async () => {
    const airports = [{ id: 1, name: 'Pearson' }];
    service.airportsForCity.mockResolvedValue(airports);
    expect(await controller.airportsForCity(1)).toEqual(airports);
    expect(service.airportsForCity).toHaveBeenCalledWith(1);
  });

  it('passengersForCity delegates to service', async () => {
    const passengers = [{ id: 1, firstName: 'John' }];
    service.passengersForCity.mockResolvedValue(passengers);
    expect(await controller.passengersForCity(1)).toEqual(passengers);
    expect(service.passengersForCity).toHaveBeenCalledWith(1);
  });
});

import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { CitiesService } from '../../../src/cities/cities.service.js';
import { City } from '../../../src/cities/city.entity.js';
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

describe('CitiesService', () => {
  let service: CitiesService;
  let repo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    repo = mockRepo();
    const module = await Test.createTestingModule({
      providers: [
        CitiesService,
        { provide: getRepositoryToken(City), useValue: repo },
      ],
    }).compile();
    service = module.get(CitiesService);
  });

  it('findAll returns cities', async () => {
    const cities = [{ id: 1, name: 'Toronto' }];
    repo.find.mockResolvedValue(cities);
    expect(await service.findAll()).toEqual(cities);
  });

  it('findOne returns a city', async () => {
    const city = { id: 1, name: 'Toronto' };
    repo.findOneBy.mockResolvedValue(city);
    expect(await service.findOne(1)).toEqual(city);
  });

  it('findOne throws when city is missing', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create saves and returns city', async () => {
    const dto = { name: 'Toronto', provinceOrState: 'Ontario', country: 'Canada', population: 3000000 };
    const city = { id: 1, ...dto };
    repo.create.mockReturnValue(city);
    repo.save.mockResolvedValue(city);
    expect(await service.create(dto)).toEqual(city);
  });

  it('update saves changes and returns city', async () => {
    const updated = { id: 1, name: 'Updated' };
    repo.update.mockResolvedValue({ affected: 1 });
    repo.findOneByOrFail.mockResolvedValue(updated);
    expect(await service.update(1, { name: 'Updated' })).toEqual(updated);
  });

  it('update throws when city is missing', async () => {
    repo.update.mockResolvedValue({ affected: 0 });
    await expect(service.update(999, { name: 'Updated' })).rejects.toThrow(NotFoundException);
  });

  it('remove deletes city', async () => {
    repo.delete.mockResolvedValue({ affected: 1 });
    await expect(service.remove(1)).resolves.toBeUndefined();
  });

  it('remove throws when city is missing', async () => {
    repo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove(999)).rejects.toThrow(NotFoundException);
  });

  it('airportsForCity returns related airports', async () => {
    const airports = [{ id: 1, name: 'Pearson' }];
    repo.findOne.mockResolvedValue({ id: 1, airports });
    expect(await service.airportsForCity(1)).toEqual(airports);
  });

  it('airportsForCity throws when city is missing', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.airportsForCity(999)).rejects.toThrow(NotFoundException);
  });

  it('passengersForCity returns related passengers', async () => {
    const passengers = [{ id: 1, firstName: 'John' }];
    repo.findOne.mockResolvedValue({ id: 1, passengers });
    expect(await service.passengersForCity(1)).toEqual(passengers);
  });

  it('passengersForCity throws when city is missing', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.passengersForCity(999)).rejects.toThrow(NotFoundException);
  });
});

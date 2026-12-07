import { Test } from '@nestjs/testing';
import { GatesController } from '../../../src/gates/gates.controller.js';
import { GatesService } from '../../../src/gates/gates.service.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockService = () => ({
  findAll: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
});

describe('GatesController', () => {
  let controller: GatesController;
  let service: ReturnType<typeof mockService>;

  beforeEach(async () => {
    service = mockService();
    const module = await Test.createTestingModule({
      controllers: [GatesController],
      providers: [{ provide: GatesService, useValue: service }],
    }).compile();
    controller = module.get(GatesController);
  });

  it('findAll delegates to the service', async () => {
    const gates = [{ id: 1, name: 'A1' }];
    service.findAll.mockResolvedValue(gates);
    expect(await controller.findAll()).toEqual(gates);
  });

  it('findOne delegates to the service with the id', async () => {
    const gate = { id: 1, name: 'A1' };
    service.findOne.mockResolvedValue(gate);
    expect(await controller.findOne(1)).toEqual(gate);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('create delegates to the service with the body', async () => {
    const dto = { name: 'B2', airportId: 1 };
    const created = { id: 1, name: 'B2' };
    service.create.mockResolvedValue(created);
    expect(await controller.create(dto)).toEqual(created);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('update delegates to the service with id and body', async () => {
    const dto = { name: 'B3' };
    const updated = { id: 1, name: 'B3' };
    service.update.mockResolvedValue(updated);
    expect(await controller.update(1, dto)).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(1, dto);
  });

  it('remove delegates to the service with the id', async () => {
    service.remove.mockResolvedValue(undefined);
    await controller.remove(1);
    expect(service.remove).toHaveBeenCalledWith(1);
  });
});

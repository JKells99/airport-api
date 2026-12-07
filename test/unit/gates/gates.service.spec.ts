import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { GatesService } from '../../../src/gates/gates.service.js';
import { Gate } from '../../../src/gates/gates.entity.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockGateRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

const mockAirportRepo = () => ({
  findOne: vi.fn(),
});

describe('GatesService', () => {
  let service: GatesService;
  let gateRepo: ReturnType<typeof mockGateRepo>;
  let airportRepo: ReturnType<typeof mockAirportRepo>;

  beforeEach(async () => {
    gateRepo = mockGateRepo();
    airportRepo = mockAirportRepo();
    const module = await Test.createTestingModule({
      providers: [
        GatesService,
        { provide: getRepositoryToken(Gate), useValue: gateRepo },
        { provide: getRepositoryToken(Airport), useValue: airportRepo },
      ],
    }).compile();
    service = module.get(GatesService);
  });

  describe('findAll', () => {
    it('returns all gates', async () => {
      const gates = [{ id: 1, name: 'A1' }];
      gateRepo.find.mockResolvedValue(gates);
      expect(await service.findAll()).toEqual(gates);
    });
  });

  describe('findOne', () => {
    it('returns the gate when found', async () => {
      const gate = { id: 1, name: 'A1' };
      gateRepo.findOne.mockResolvedValue(gate);
      expect(await service.findOne(1)).toEqual(gate);
    });

    it('returns null when not found', async () => {
      gateRepo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  describe('create', () => {
    it('creates a gate linked to the airport', async () => {
      const dto = { name: 'B2', airportId: 1 };
      const airport = { id: 1, name: 'Heathrow' };
      const saved = { id: 1, name: 'B2', airport };
      airportRepo.findOne.mockResolvedValue(airport);
      gateRepo.findOne.mockResolvedValue(null);
      gateRepo.create.mockReturnValue(saved);
      gateRepo.save.mockResolvedValue(saved);

      expect(await service.create(dto)).toEqual(saved);
      expect(gateRepo.create).toHaveBeenCalledWith({ ...dto, airport });
    });

    it('throws NotFoundException when airport does not exist', async () => {
      airportRepo.findOne.mockResolvedValue(null);
      gateRepo.findOne.mockResolvedValue(null);

      await expect(service.create({ name: 'B2', airportId: 999 }))
        .rejects.toThrow(NotFoundException);
    });

    it('throws ConflictException when gate name already exists at airport', async () => {
      const airport = { id: 1, name: 'Heathrow' };
      airportRepo.findOne.mockResolvedValue(airport);
      gateRepo.findOne.mockResolvedValue({ id: 2, name: 'B2' });

      await expect(service.create({ name: 'B2', airportId: 1 }))
        .rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('updates and returns the gate', async () => {
      const updated = { id: 1, name: 'C3' };
      gateRepo.update.mockResolvedValue({ affected: 1 });
      gateRepo.findOne.mockResolvedValue(updated);

      expect(await service.update(1, { name: 'C3' })).toEqual(updated);
    });
  });

  describe('remove', () => {
    it('deletes the gate', async () => {
      gateRepo.delete.mockResolvedValue({ affected: 1 });
      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(gateRepo.delete).toHaveBeenCalledWith({ id: 1 });
    });
  });
});

import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { FlightsService } from '../../../src/flights/flights.service.js';
import { Flight } from '../../../src/flights/flights.entity.js';
import { Airport } from '../../../src/airport/airport.entity.js';
import { Aircraft } from '../../../src/aircrafts/aircraft.entity.js';
import { Gate } from '../../../src/gates/gates.entity.js';
import { Passenger } from '../../../src/passengers/passenger.entity.js';
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockFlightRepo = () => ({
  find: vi.fn(),
  findOne: vi.fn(),
  create: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
});

const mockAirportRepo = () => ({ findOne: vi.fn() });
const mockAircraftRepo = () => ({ findOne: vi.fn() });
const mockGateRepo = () => ({ findOne: vi.fn() });
const mockPassengerRepo = () => ({ findOne: vi.fn() });

describe('FlightsService', () => {
  let service: FlightsService;
  let flightRepo: ReturnType<typeof mockFlightRepo>;
  let airportRepo: ReturnType<typeof mockAirportRepo>;
  let aircraftRepo: ReturnType<typeof mockAircraftRepo>;
  let gateRepo: ReturnType<typeof mockGateRepo>;

  const airport1 = { id: 1, name: 'Heathrow', code: 'LHR', country: 'UK' };
  const airport2 = { id: 2, name: 'CDG', code: 'CDG', country: 'France' };
  const gate1 = { id: 1, name: 'A1' };
  const gate2 = { id: 2, name: 'B3' };
  const aircraft = { id: 1, model: 'A320', manufacturer: 'Airbus', capacity: 194, range: 6300 };

  const validDto = {
    flightNumber: 'BA100',
    departureTime: '2027-04-10T08:00:00Z',
    arrivalTime: '2027-04-10T11:00:00Z',
    departureAirportId: 1,
    arrivalAirportId: 2,
    departureGateId: 1,
    arrivalGateId: 2,
    aircraftId: 1,
  };

  beforeEach(async () => {
    flightRepo = mockFlightRepo();
    airportRepo = mockAirportRepo();
    aircraftRepo = mockAircraftRepo();
    gateRepo = mockGateRepo();
    const passengerRepo = mockPassengerRepo();

    const module = await Test.createTestingModule({
      providers: [
        FlightsService,
        { provide: getRepositoryToken(Flight), useValue: flightRepo },
        { provide: getRepositoryToken(Airport), useValue: airportRepo },
        { provide: getRepositoryToken(Aircraft), useValue: aircraftRepo },
        { provide: getRepositoryToken(Gate), useValue: gateRepo },
        { provide: getRepositoryToken(Passenger), useValue: passengerRepo },
      ],
    }).compile();

    service = module.get(FlightsService);
  });

  describe('findAll', () => {
    it('returns all flights with relations', async () => {
      const flights = [{ id: 1, flightNumber: 'BA100' }];
      flightRepo.find.mockResolvedValue(flights);
      expect(await service.findAll()).toEqual(flights);
      expect(flightRepo.find).toHaveBeenCalledWith({
        relations: {
          departureAirport: true,
          aircraft: true,
          arrivalAirport: true,
          passengers: true,
          departureGate: true,
          arrivalGate: true,
        },
      });
    });

    it('returns empty array when no flights exist', async () => {
      flightRepo.find.mockResolvedValue([]);
      expect(await service.findAll()).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('returns the flight when found', async () => {
      const flight = { id: 1, flightNumber: 'BA100' };
      flightRepo.findOne.mockResolvedValue(flight);
      expect(await service.findOne(1)).toEqual(flight);
    });

    it('returns null when not found', async () => {
      flightRepo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  describe('create', () => {
    it('creates a flight when all references are valid', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(airport1)
        .mockResolvedValueOnce(airport2);
      gateRepo.findOne
        .mockResolvedValueOnce(gate1)
        .mockResolvedValueOnce(gate2);
      aircraftRepo.findOne.mockResolvedValue(aircraft);

      const saved = { id: 1, ...validDto, departureAirport: airport1, arrivalAirport: airport2, aircraft, departureGate: gate1, arrivalGate: gate2 };
      flightRepo.create.mockReturnValue(saved);
      flightRepo.save.mockResolvedValue(saved);

      const result = await service.create(validDto);
      expect(result).toEqual(saved);
      expect(flightRepo.create).toHaveBeenCalled();
      expect(flightRepo.save).toHaveBeenCalledWith(saved);
    });

    it('throws BadRequestException when departure airport does not exist', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(airport2);
      gateRepo.findOne
        .mockResolvedValueOnce(gate1)
        .mockResolvedValueOnce(gate2);
      aircraftRepo.findOne.mockResolvedValue(aircraft);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when arrival airport does not exist', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(airport1)
        .mockResolvedValueOnce(null);
      gateRepo.findOne
        .mockResolvedValueOnce(gate1)
        .mockResolvedValueOnce(gate2);
      aircraftRepo.findOne.mockResolvedValue(aircraft);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when aircraft does not exist', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(airport1)
        .mockResolvedValueOnce(airport2);
      gateRepo.findOne
        .mockResolvedValueOnce(gate1)
        .mockResolvedValueOnce(gate2);
      aircraftRepo.findOne.mockResolvedValue(null);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when departure gate does not exist', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(airport1)
        .mockResolvedValueOnce(airport2);
      gateRepo.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(gate2);
      aircraftRepo.findOne.mockResolvedValue(aircraft);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when arrival gate does not exist', async () => {
      airportRepo.findOne
        .mockResolvedValueOnce(airport1)
        .mockResolvedValueOnce(airport2);
      gateRepo.findOne
        .mockResolvedValueOnce(gate1)
        .mockResolvedValueOnce(null);
      aircraftRepo.findOne.mockResolvedValue(aircraft);

      await expect(service.create(validDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('updates and returns the flight', async () => {
      const updated = { id: 1, flightNumber: 'BA101', status: 'Departed' };
      flightRepo.update.mockResolvedValue({ affected: 1 });
      flightRepo.findOne.mockResolvedValue(updated);

      expect(await service.updateFlightStatus(1, { status: 'Departed' })).toEqual(updated);
      expect(flightRepo.update).toHaveBeenCalledWith({ id: 1 }, { status: 'Departed' });
    });

    it('returns null when updating a non-existent flight', async () => {
      flightRepo.update.mockResolvedValue({ affected: 0 });
      flightRepo.findOne.mockResolvedValue(null);

      expect(await service.updateFlightStatus(999, { status: 'Cancelled' })).toBeNull();
    });
  });

  describe('remove', () => {
    it('deletes the flight', async () => {
      flightRepo.delete.mockResolvedValue({ affected: 1 });
      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(flightRepo.delete).toHaveBeenCalledWith({ id: 1 });
    });
  });
});

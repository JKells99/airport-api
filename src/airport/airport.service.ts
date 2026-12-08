import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Airport } from './airport.entity.js';
import type { CreateAirportDto } from './dto/create-airport.dto.js';
import type { UpdateAirportDto } from './dto/update-airport.dto.js';
import { Gate } from '../gates/gates.entity.js';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
import { City } from '../cities/city.entity.js';
import { Flight } from '../flights/flights.entity.js';

@Injectable()
export class AirportService {
  
  constructor(
    @InjectRepository(Airport) private readonly airports: Repository<Airport>,
    @InjectRepository(City) private readonly cities: Repository<City>,
  ) {}

  findAll(): Promise<Airport[]> {
    return this.airports.find({ relations: { city: true, gates: true, aircraft: true, departureFlights: true, arrivalFlights: true } });
  }

  async findOne(id: number): Promise<Airport> {
    const airport = await this.airports.findOne({ where: { id }, relations: { city: true, gates: true, aircraft: true, departureFlights: true, arrivalFlights: true } });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport;
  }

  async create(dto: CreateAirportDto): Promise<Airport> {
    try {
      if (!dto.cityId) throw new BadRequestException('Missing required field');

      const city = await this.cities.findOneBy({ id: dto.cityId });
      if (!city) throw new NotFoundException('City not found');

      const { cityId: _cityId, ...airportData } = dto;
      return await this.airports.save(this.airports.create({ ...airportData, city }));
    } catch (error) {
      if (error instanceof QueryFailedError && (error as any).driverError?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Airport code already exists');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateAirportDto): Promise<Airport> {
    const airport = await this.airports.findOne({ where: { id }, relations: { city: true } });
    if (!airport) throw new NotFoundException('Airport not found');

    const { cityId, ...airportData } = dto;
    if (cityId !== undefined) {
      const city = await this.cities.findOneBy({ id: cityId });
      if (!city) throw new NotFoundException('City not found');
      airport.city = city;
    }

    Object.assign(airport, airportData);
    return this.airports.save(airport);
  }

  async remove(id: number): Promise<void> {
    const result = await this.airports.delete({ id });
    if (!result.affected) throw new NotFoundException('Airport not found');
  }

  async gatesForAirport(id: number): Promise<Gate[]> {
    const airport = await this.airports.findOne({
      where: { id },
      relations: { gates: true },
    });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport.gates;
  }

  async flightsForAirport(id: number) {
    const departureFlightsPromise = this.departureFlightsForAirport(id);
    const arrivalFlightsPromise = this.arrivalFlightsForAirport(id);

    return Promise.all([departureFlightsPromise, arrivalFlightsPromise]).then(([departureFlights, arrivalFlights]) => {
      return [...departureFlights, ...arrivalFlights];
    });
  }

  async aircraftForAirport(id: number): Promise<Aircraft[]> {
    const airport = await this.airports.findOne({
      where: { id },
      relations: { aircraft: true },
    });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport.aircraft;
  }

  async departureFlightsForAirport(id: number): Promise<Flight[]> {
    const airport = await this.airports.findOne({
      where: { id },
      relations: { departureFlights: { departureGate: true, arrivalGate: true, aircraft: true, arrivalAirport: true } },
    });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport.departureFlights;
  }

  async arrivalFlightsForAirport(id: number): Promise<Flight[]> {
    const airport = await this.airports.findOne({
      where: { id },
      relations: { arrivalFlights: { departureGate: true, arrivalGate: true, aircraft: true, departureAirport: true } },
    });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport.arrivalFlights;
  }
}

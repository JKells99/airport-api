import { Injectable, NotFoundException } from '@nestjs/common';
import { Aircraft } from './aircraft.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateAircraftDto } from './dtos/CreateAircraftsDto.js';
import { Airport } from '../airport/airport.entity.js';

@Injectable()
export class AircraftsService {
  constructor(
    @InjectRepository(Aircraft)
    private readonly aircrafts: Repository<Aircraft>,
    @InjectRepository(Airport)
    private readonly airports: Repository<Airport>,
  ) {}

  async addAirportToAircraft(
    aircraftId: number,
    airportId: number,
  ): Promise<Aircraft> {
    const aircraft = await this.aircrafts.findOne({
      where: { id: aircraftId },
      relations: { airports: true },
    });
    if (!aircraft) throw new NotFoundException('Aircraft not found');

    const airport = await this.airports.findOneBy({ id: airportId });
    if (!airport) throw new NotFoundException('Airport not found');

    aircraft.airports.push(airport);
    return this.aircrafts.save(aircraft);
  }

  async findOne(id: number) {
    try {
      return await this.aircrafts.findOneOrFail({
        where: { id },
        relations: { airports: true },
      });
    } catch (error) {
      throw new Error('Aircraft not found');
    }
  }

  async findAll(): Promise<Aircraft[]> {
    return await this.aircrafts.find({ relations: { airports: true } });
  }

  async create(dto: CreateAircraftDto): Promise<Aircraft> {
    try {
      return await this.aircrafts.save(this.aircrafts.create(dto));
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).driverError?.code === 'ER_DUP_ENTRY'
      ) {
        throw new Error('Aircraft model already exists');
      }
      throw error;
    }
  }
}

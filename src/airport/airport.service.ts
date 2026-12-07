import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Airport } from './airport.entity.js';
import type { CreateAirportDto } from './dto/create-airport.dto.js';
import type { UpdateAirportDto } from './dto/update-airport.dto.js';
import { Gate } from '../gates/gates.entity.js';
import { Aircraft } from '../aircrafts/aircraft.entity.js';

@Injectable()
export class AirportService {
  constructor(@InjectRepository(Airport) private readonly airports: Repository<Airport>) {}

  findAll(): Promise<Airport[]> {
    return this.airports.find();
  }

  async findOne(id: number): Promise<Airport> {
    const airport = await this.airports.findOneBy({ id });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport;
  }

  async create(dto: CreateAirportDto): Promise<Airport> {
    try {
      return await this.airports.save(this.airports.create(dto));
    } catch (error) {
      if (error instanceof QueryFailedError && (error as any).driverError?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Airport code already exists');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateAirportDto): Promise<Airport> {
    const result = await this.airports.update({ id }, dto);
    if (!result.affected) throw new NotFoundException('Airport not found');
    return this.airports.findOneByOrFail({ id });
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

  async aircraftForAirport(id: number): Promise<Aircraft[]> {
    const airport = await this.airports.findOne({
      where: { id },
      relations: { aircraft: true },
    });
    if (!airport) throw new NotFoundException('Airport not found');
    return airport.aircraft;
  }
}

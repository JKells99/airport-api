import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from './city.entity.js';
import type { CreateCityDto } from './dto/create-city.dto.js';
import type { UpdateCityDto } from './dto/update-city.dto.js';
import { Airport } from '../airport/airport.entity.js';
import { Passenger } from '../passengers/passenger.entity.js';

@Injectable()
export class CitiesService {
  constructor(@InjectRepository(City) private readonly cities: Repository<City>) {}

  findAll(): Promise<City[]> {
    return this.cities.find();
  }

  async findOne(id: number): Promise<City> {
    const city = await this.cities.findOneBy({ id });
    if (!city) throw new NotFoundException('City not found');
    return city;
  }

  async create(dto: CreateCityDto): Promise<City> {
    return this.cities.save(this.cities.create(dto));
  }

  async update(id: number, dto: UpdateCityDto): Promise<City> {
    const result = await this.cities.update({ id }, dto);
    if (!result.affected) throw new NotFoundException('City not found');
    return this.cities.findOneByOrFail({ id });
  }

  async remove(id: number): Promise<void> {
    const result = await this.cities.delete({ id });
    if (!result.affected) throw new NotFoundException('City not found');
  }

  async airportsForCity(id: number): Promise<Airport[]> {
    const city = await this.cities.findOne({
      where: { id },
      relations: { airports: true },
    });
    if (!city) throw new NotFoundException('City not found');
    return city.airports;
  }

  async passengersForCity(id: number): Promise<Passenger[]> {
    const city = await this.cities.findOne({
      where: { id },
      relations: { passengers: true },
    });
    if (!city) throw new NotFoundException('City not found');
    return city.passengers;
  }
}

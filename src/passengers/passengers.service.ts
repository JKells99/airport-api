import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePassengerDto } from './dto/create-passenger.dto.js';
import type { PassengerResponseDto } from './dto/passenger-response.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Passenger } from './passenger.entity.js';
import { Repository } from 'typeorm';
import { City } from '../cities/city.entity.js';
import type { UpdatePassengerDto } from './dto/update-passenger.dto.js';

@Injectable()
export class PassengersService {

  constructor(
    @InjectRepository(Passenger) private readonly passengers: Repository<Passenger>,
    @InjectRepository(City) private readonly cities: Repository<City>,
  ) {}

  async create(createPassengerDto: CreatePassengerDto): Promise<PassengerResponseDto> {
    const city = await this.cities.findOneBy({ id: createPassengerDto.cityId });
    if (!city) throw new NotFoundException('City not found');

    const { cityId: _cityId, ...passengerData } = createPassengerDto;
    const passenger = await this.passengers.save(this.passengers.create({ ...passengerData, city }));
    return { id: passenger.id, firstName: passenger.firstName, lastName: passenger.lastName };
  }

  async findAll() {
    return await this.passengers.find({ relations: { city: true } });
  }

  async findOne(id: number) {
    return await this.passengers.findOne({ where: { id }, relations: { city: true } });
  }
  
  async remove(id: number) {
    await this.passengers.delete({ id });
  }

  async update(id: number, updatePassengerDto: UpdatePassengerDto): Promise<PassengerResponseDto | null> {
    const passenger = await this.passengers.findOne({ where: { id }, relations: { city: true } });
    if (!passenger) return null;

    const { cityId, ...passengerData } = updatePassengerDto;
    if (cityId !== undefined) {
      const city = await this.cities.findOneBy({ id: cityId });
      if (!city) throw new NotFoundException('City not found');
      passenger.city = city;
    }

    Object.assign(passenger, passengerData);
    await this.passengers.save(passenger);

    return { id: passenger.id, firstName: passenger.firstName, lastName: passenger.lastName };
  }


}

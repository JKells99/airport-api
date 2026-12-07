import { Injectable } from '@nestjs/common';
import { CreatePassengerDto } from './dto/create-passenger.dto.js';
import type { PassengerResponseDto } from './dto/passenger-response.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Passenger } from './passenger.entity.js';
import {Repository} from 'typeorm'

@Injectable()
export class PassengersService {

  constructor(@InjectRepository(Passenger) private readonly passengers: Repository<Passenger>) {}

  async create(createPassengerDto: CreatePassengerDto): Promise<PassengerResponseDto> {
    const passenger = await this.passengers.save(this.passengers.create(createPassengerDto));
    return { id: passenger.id, firstName: passenger.firstName, lastName: passenger.lastName };
  }

  async findAll() {
    return await this.passengers.find();
  }

  async findOne(id: number) {
    return await this.passengers.findOne({ where: { id } });
  }
  
  async remove(id: number) {
    await this.passengers.delete({ id });
  }

  async update(id: number, updatePassengerDto: Partial<CreatePassengerDto>): Promise<PassengerResponseDto | null> {
    await this.passengers.update({ id }, updatePassengerDto);
    const passenger = await this.passengers.findOne({ where: { id } });
    if (!passenger) return null;
    return { id: passenger.id, firstName: passenger.firstName, lastName: passenger.lastName };
  }


}

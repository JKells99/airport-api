import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {  Repository } from 'typeorm';
import { Flight } from './flights.entity.js';
import { Airport } from '../airport/airport.entity.js';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
import { Gate } from '../gates/gates.entity.js';
import { Passenger } from '../passengers/passenger.entity.js';
import { CreateFlightDto } from './dto/createflight.dto.js';


@Injectable()
export class FlightsService {
  
    
    constructor(
        @InjectRepository(Flight) private readonly flightsRepository: Repository<Flight>,
        @InjectRepository(Airport) private readonly airportRepository: Repository<Airport>,
        @InjectRepository(Aircraft) private readonly aircraftRepository: Repository<Aircraft>,
        @InjectRepository(Gate) private readonly gateRepository: Repository<Gate>,
        @InjectRepository(Passenger) private readonly passengerRepository: Repository<Passenger>
    ){}


    async findAll() {
        return await this.flightsRepository.find({ relations: { departureAirport: true, aircraft: true, arrivalAirport: true, passengers: true,departureGate: true,arrivalGate: true } });
    }

    async findOne(id: number) {
        return await this.flightsRepository.findOne({ where: { id }, relations: { departureAirport: true, aircraft: true, arrivalAirport: true, passengers: true,departureGate: true,arrivalGate: true } });
    }

    async remove(id: number) {
        await this.flightsRepository.delete({ id });
    }

    async update(id: number, flight: any) {
        await this.flightsRepository.update({ id }, flight);
        return await this.flightsRepository.findOne({ where: { id } });
    }

    async create(dto: CreateFlightDto): Promise <Flight> {
        const departureAirport = await this.airportRepository.findOne({ where: { id: dto.departureAirportId } });
        const arrivalAirport = await this.airportRepository.findOne({ where: { id: dto.arrivalAirportId } });
        const aircraft = await this.aircraftRepository.findOne({ where: { id: dto.aircraftId } });
        const departureGate = await this.gateRepository.findOne({ where: { id: dto.departureGateId } });
        const arrivalGate = await this.gateRepository.findOne({ where: { id: dto.arrivalGateId } });

        if (!departureAirport || !arrivalAirport || !aircraft || !departureGate || !arrivalGate) {
            throw new  BadRequestException('Invalid departure airport, arrival airport, aircraft, departure gate or arrival gate');
        }

        const flight = this.flightsRepository.create({
            ...dto,
            departureAirport,
            arrivalAirport,
            aircraft,
            departureGate,
            arrivalGate
        });

        return await this.flightsRepository.save(flight);
    }

      addPassenger(id: number, passengerId: number) {
      if(!id || !passengerId) {
        throw new BadRequestException('Flight ID and Passenger ID are required');
      }
      return this.flightsRepository.createQueryBuilder()
        .relation(Flight, "passengers")
        .of(id)
        .add(passengerId);
        }

    removePassenger(id: number, passengerId: number) {
      if(!id || !passengerId) {
        throw new BadRequestException('Flight ID and Passenger ID are required');
      }
      return this.flightsRepository.createQueryBuilder()
        .relation(Flight, "passengers")
        .of(id)
        .remove(passengerId);
    }

   



}



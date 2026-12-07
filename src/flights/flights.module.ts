import { Module } from '@nestjs/common';
import { FlightsService } from './flights.service.js';
import { FlightsController } from './flights.controller.js';
import { Passenger } from '../passengers/passenger.entity.js';
import { Gate } from '../gates/gates.entity.js';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
import { Airport } from '../airport/airport.entity.js';
import { Flight } from './flights.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Flight, Airport, Aircraft, Gate, Passenger])],
  controllers: [FlightsController],
  providers: [FlightsService],
})
export class FlightsModule {}

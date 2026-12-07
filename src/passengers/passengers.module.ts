import { Module } from '@nestjs/common';
import { PassengersService } from './passengers.service.js';
import { PassengersController } from './passengers.controller.js';
import { Passenger } from './passenger.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { City } from '../cities/city.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Passenger, City])],
  controllers: [PassengersController],
  providers: [PassengersService],
})
export class PassengersModule {}

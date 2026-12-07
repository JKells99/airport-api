import { Module } from '@nestjs/common';
import { PassengersService } from './passengers.service.js';
import { PassengersController } from './passengers.controller.js';
import { Passenger } from './passenger.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Passenger])],
  controllers: [PassengersController],
  providers: [PassengersService],
})
export class PassengersModule {}

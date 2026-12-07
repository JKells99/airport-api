import { Module } from '@nestjs/common';
import { AircraftsService } from './aircrafts.service.js';
import { AircraftsController } from './aircrafts.controller.js';
import { Aircraft } from './aircraft.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Airport } from '../airport/airport.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Aircraft,Airport])],
  controllers: [AircraftsController],
  providers: [AircraftsService],
})
export class AircraftsModule {}

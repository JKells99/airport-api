import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Airport } from './airport.entity.js';
import { AirportController } from './airport.controller.js';
import { AirportService } from './airport.service.js';
import { City } from '../cities/city.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Airport, City])],
  controllers: [AirportController],
  providers: [AirportService],
})
export class AirportModule {}

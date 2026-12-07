import { Module } from '@nestjs/common';
import { GatesService } from './gates.service.js';
import { GatesController } from './gates.controller.js';
import { Gate } from './gates.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Airport } from '../airport/airport.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Gate, Airport])],
  controllers: [GatesController],
  providers: [GatesService],
})
export class GatesModule {}

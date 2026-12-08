import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { AircraftsService } from './aircrafts.service.js';
import {  CreateAircraftSchema, type CreateAircraftDto  } from './dtos/CreateAircraftsDto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('aircrafts')
export class AircraftsController {
  constructor(private readonly aircraftsService: AircraftsService) {}

  @Public()
  @Get()
  findAll() {
    return this.aircraftsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.aircraftsService.findOne(id);
  }

  @Can(AdminPolicy, 'manage')
  @Post()
  create(@Body({schema: CreateAircraftSchema}) dto: CreateAircraftDto) {
    return this.aircraftsService.create(dto);
  }

  @Can(AdminPolicy, 'manage')
  @Post(':aircraftId/airports/:airportId')
  addAirportToAircraft(@Param('aircraftId', ParseIntPipe) aircraftId: number, @Param('airportId', ParseIntPipe) airportId: number) {
    return this.aircraftsService.addAirportToAircraft(aircraftId, airportId);
  }
}
  
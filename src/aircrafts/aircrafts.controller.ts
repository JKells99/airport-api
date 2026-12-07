import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AircraftsService } from './aircrafts.service.js';
import {  CreateAircraftSchema, type CreateAircraftDto  } from './dtos/CreateAircraftsDto.js';

@Controller('aircrafts')
export class AircraftsController {
  constructor(private readonly aircraftsService: AircraftsService) {}

  @Get()
  findAll() {
    return this.aircraftsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.aircraftsService.findOne(id);
  }

  @Post()
  create(@Body({schema: CreateAircraftSchema}) dto: CreateAircraftDto) {
    return this.aircraftsService.create(dto);
  }

  @Post(':aircraftId/airports/:airportId')
  addAirportToAircraft(@Param('aircraftId', ParseIntPipe) aircraftId: number, @Param('airportId', ParseIntPipe) airportId: number) {
    return this.aircraftsService.addAirportToAircraft(aircraftId, airportId);
  }
}
  
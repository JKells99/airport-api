import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { AirportService } from './airport.service.js';
import { CreateAirportSchema, type CreateAirportDto } from './dto/create-airport.dto.js';
import { UpdateAirportSchema, type UpdateAirportDto } from './dto/update-airport.dto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('airports')
export class AirportController {
  constructor(private readonly airportService: AirportService) {}

  @Public()
  @Get()
  findAll() {
    return this.airportService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.findOne(id);
  }

  @Public()
  @Get(':id/gates')
  gatesForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.gatesForAirport(id);
  }

  @Public()
  @Get(':id/aircraft')
  aircraftForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.aircraftForAirport(id);
  }

  @Public()
  @Get(':id/arrival-flights')
  arrivalFlightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.arrivalFlightsForAirport(id);
  }

  @Public()
  @Get(':id/departure-flights')
  departureFlightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.departureFlightsForAirport(id);
  }

  @Public()
  @Get(':id/flights')
  async flightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return await this.airportService.flightsForAirport(id);
  }

  @Can(AdminPolicy, 'manage')
  @Post()
  create(@Body({ schema: CreateAirportSchema }) dto: CreateAirportDto) {
    return this.airportService.create(dto);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body({ schema: UpdateAirportSchema }) dto: UpdateAirportDto) {
    return this.airportService.update(id, dto);
  }

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.remove(id);
  }
}

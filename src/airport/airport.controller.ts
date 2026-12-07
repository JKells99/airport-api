import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AirportService } from './airport.service.js';
import { CreateAirportSchema, type CreateAirportDto } from './dto/create-airport.dto.js';
import { UpdateAirportSchema, type UpdateAirportDto } from './dto/update-airport.dto.js';

@Controller('airports')
export class AirportController {
  constructor(private readonly airportService: AirportService) {}

  @Get()
  findAll() {
    return this.airportService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.findOne(id);
  }

  @Get(':id/gates')
  gatesForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.gatesForAirport(id);
  }

  @Get(':id/aircraft')
  aircraftForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.aircraftForAirport(id);
  }

  @Get(':id/arrival-flights')
  arrivalFlightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.arrivalFlightsForAirport(id);
  }

  @Get(':id/departure-flights')
  departureFlightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.departureFlightsForAirport(id);
  }

  @Get(':id/flights')
  async flightsForAirport(@Param('id', ParseIntPipe) id: number) {
    return await this.airportService.flightsForAirport(id);
  }

  @Post()
  create(@Body({ schema: CreateAirportSchema }) dto: CreateAirportDto) {
    return this.airportService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body({ schema: UpdateAirportSchema }) dto: UpdateAirportDto) {
    return this.airportService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.airportService.remove(id);
  }
}

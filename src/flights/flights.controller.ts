import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { FlightsService } from './flights.service.js';
import { CreateFlightSchema , type CreateFlightDto} from './dto/createflight.dto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('flights')
export class FlightsController {
  constructor(private readonly flightsService: FlightsService) {}

  @Public()
  @Get()
  findAll() {
    return this.flightsService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.flightsService.findOne(id);
  }

  @Can(AdminPolicy, 'manage')
  @Post()
  createFlight(@Body({ schema: CreateFlightSchema  }) dto: CreateFlightDto) {
    return this.flightsService.create(dto);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  updateFlight(@Param('id', ParseIntPipe) id: number, @Body() body: { status: string }) {
    return this.flightsService.update(id, { status: body.status });
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id/add-passenger/:passengerId')
  addPassenger(@Param('id', ParseIntPipe) id: number, @Param('passengerId', ParseIntPipe) passengerId: number) {
    return this.flightsService.addPassenger(id, passengerId);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id/remove-passenger/:passengerId')
  removePassenger(@Param('id', ParseIntPipe) id: number, @Param('passengerId', ParseIntPipe) passengerId: number) {
    return this.flightsService.removePassenger(id, passengerId);
  }

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  removeFlight(@Param('id', ParseIntPipe) id: number) {
    return this.flightsService.remove(id);
  }
}

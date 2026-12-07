import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PassengersService } from './passengers.service.js';
import { CreatePassengerSchema, type CreatePassengerDto } from './dto/create-passenger.dto.js';
import { UpdatePassengerSchema, type UpdatePassengerDto } from './dto/update-passenger.dto.js';

@Controller('passengers')
export class PassengersController {
  constructor(private readonly passengersService: PassengersService) {}

  @Post()
  create(@Body({schema: CreatePassengerSchema}) dto: CreatePassengerDto) {
    return this.passengersService.create(dto);
  }

  @Get()
  findAll() {
    return this.passengersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.passengersService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.passengersService.remove(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body({ schema: UpdatePassengerSchema }) updatePassengerDto: UpdatePassengerDto) {
    return this.passengersService.update(+id, updatePassengerDto);
  }
}

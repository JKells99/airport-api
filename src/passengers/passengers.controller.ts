import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { PassengersService } from './passengers.service.js';
import { CreatePassengerSchema, type CreatePassengerDto } from './dto/create-passenger.dto.js';
import { UpdatePassengerSchema, type UpdatePassengerDto } from './dto/update-passenger.dto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('passengers')
export class PassengersController {
  constructor(private readonly passengersService: PassengersService) {}

  @Can(AdminPolicy, 'manage')
  @Post()
  create(@Body({schema: CreatePassengerSchema}) dto: CreatePassengerDto) {
    return this.passengersService.create(dto);
  }

  @Public()
  @Get()
  findAll() {
    return this.passengersService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.passengersService.findOne(+id);
  }

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.passengersService.remove(+id);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  update(@Param('id') id: string, @Body({ schema: UpdatePassengerSchema }) updatePassengerDto: UpdatePassengerDto) {
    return this.passengersService.update(+id, updatePassengerDto);
  }
}

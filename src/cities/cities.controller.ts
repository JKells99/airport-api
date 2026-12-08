import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CitiesService } from './cities.service.js';
import { CreateCitySchema, type CreateCityDto } from './dto/create-city.dto.js';
import { UpdateCitySchema, type UpdateCityDto } from './dto/update-city.dto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Public()
  @Get()
  findAll() {
    return this.citiesService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.findOne(id);
  }

  @Public()
  @Get(':id/airports')
  airportsForCity(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.airportsForCity(id);
  }

  @Public()
  @Get(':id/passengers')
  passengersForCity(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.passengersForCity(id);
  }

  @Can(AdminPolicy, 'manage')
  @Post()
  create(@Body({ schema: CreateCitySchema }) dto: CreateCityDto) {
    return this.citiesService.create(dto);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body({ schema: UpdateCitySchema }) dto: UpdateCityDto) {
    return this.citiesService.update(id, dto);
  }

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.remove(id);
  }
}

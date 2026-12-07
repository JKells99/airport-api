import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CitiesService } from './cities.service.js';
import { CreateCitySchema, type CreateCityDto } from './dto/create-city.dto.js';
import { UpdateCitySchema, type UpdateCityDto } from './dto/update-city.dto.js';

@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  findAll() {
    return this.citiesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.findOne(id);
  }

  @Get(':id/airports')
  airportsForCity(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.airportsForCity(id);
  }

  @Get(':id/passengers')
  passengersForCity(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.passengersForCity(id);
  }

  @Post()
  create(@Body({ schema: CreateCitySchema }) dto: CreateCityDto) {
    return this.citiesService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body({ schema: UpdateCitySchema }) dto: UpdateCityDto) {
    return this.citiesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.citiesService.remove(id);
  }
}

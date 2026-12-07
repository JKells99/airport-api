import { Body, Controller,  Delete, Get,  HttpCode,  Param, ParseIntPipe,Patch, Post } from '@nestjs/common';
import { GatesService } from './gates.service.js';

@Controller('gates')
export class GatesController {
  constructor(private readonly gatesService: GatesService) {}

  @Get()
  findAll() {
    return this.gatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gatesService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() gate: any) {
    
    return this.gatesService.create(gate);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() gate: any) {
    return this.gatesService.update(id, gate);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.gatesService.remove(id);
  }
}

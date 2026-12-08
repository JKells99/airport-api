import { Body, Controller,  Delete, Get,  HttpCode,  Param, ParseIntPipe,Patch, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { GatesService } from './gates.service.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('gates')
export class GatesController {
  constructor(private readonly gatesService: GatesService) {}

  @Public()
  @Get()
  findAll() {
    return this.gatesService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gatesService.findOne(id);
  }

  @Can(AdminPolicy, 'manage')
  @Post()
  @HttpCode(201)
  create(@Body() gate: any) {
    return this.gatesService.create(gate);
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() gate: any) {
    return this.gatesService.update(id, gate);
  }

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.gatesService.remove(id);
  }
}

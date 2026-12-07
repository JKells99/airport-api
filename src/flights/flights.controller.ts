import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { FlightsService } from './flights.service.js';
import { CreateFlightSchema , type CreateFlightDto} from './dto/createflight.dto.js';


@Controller('flights')
export class FlightsController {
  constructor(private readonly flightsService: FlightsService) {}


  @Get()
  findAll() {
    return this.flightsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.flightsService.findOne(id);
  }
  @Post()
  createFlight(@Body({ schema: CreateFlightSchema  }) dto: CreateFlightDto) {
    return this.flightsService.create(dto);
  } 

  
}

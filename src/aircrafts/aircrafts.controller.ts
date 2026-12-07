import { Controller } from '@nestjs/common';
import { AircraftsService } from './aircrafts.service.js';

@Controller('aircrafts')
export class AircraftsController {
  constructor(private readonly aircraftsService: AircraftsService) {}
}

import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { FlightsService } from './flights.service.js';
import { CreateFlightSchema , type CreateFlightDto} from './dto/createflight.dto.js';
import { AdminPolicy } from '../auth/admin.policy.js';

@Controller('flights')
export class FlightsController {
  /**
   * @description Initializes the FlightsController with the necessary service.
   * @constructor
   * @param flightsService The service for managing flights.
   */
  constructor(private readonly flightsService: FlightsService) {}

  /**
   * Get all flights
   * @description Retrieves all flights from the database.
   * @returns An array of flights
   */

  @Public()
  @Get()
  findAll() {
    return this.flightsService.findAll();
  }

  /**
   * Get a flight by its ID
   * @description Retrieves a flight from the database by its ID.
   * @param id The ID of the flight to retrieve
   * @returns The flight with the specified ID
   */

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.flightsService.findOne(id);
  }

  /**
   * Create a new flight
   * @access Admin only
   * @param dto The data transfer object containing the flight details
   * @returns The created flight
   */

  @Can(AdminPolicy, 'manage')
  @Post()
  createFlight(@Body({ schema: CreateFlightSchema  }) dto: CreateFlightDto) {
    return this.flightsService.create(dto);
  }

  /**
   * Update the status of a flight
   * @access Admin only
   * @param id The ID of the flight to update
   * @param body An object containing the new status of the flight
   * @returns The updated flight
   */

  @Can(AdminPolicy, 'manage')
  @Patch(':id')
  updateFlightStatus(@Param('id', ParseIntPipe) id: number, @Body() body: { status: string }) {
    return this.flightsService.updateFlightStatus(id, body);
  }

  /**
   * Add a passenger to a flight
   * @access Admin only
   * @param id The ID of the flight to add the passenger to
   * @param passengerId The ID of the passenger to add to the flight
   * @returns The updated flight with the added passenger
   */

  @Can(AdminPolicy, 'manage')
  @Patch(':id/add-passenger/:passengerId')
  addPassenger(@Param('id', ParseIntPipe) id: number, @Param('passengerId', ParseIntPipe) passengerId: number) {
    return this.flightsService.addPassenger(id, passengerId);
  }

  /**
   * Remove a passenger from a flight
   * @access Admin only
   * @param id The ID of the flight to remove the passenger from
   * @param passengerId The ID of the passenger to remove from the flight
   * @returns The updated flight with the removed passenger
   */

  @Can(AdminPolicy, 'manage')
  @Patch(':id/remove-passenger/:passengerId')
  removePassenger(@Param('id', ParseIntPipe) id: number, @Param('passengerId', ParseIntPipe) passengerId: number) {
    return this.flightsService.removePassenger(id, passengerId);
  }

  /**
   * Remove a flight by its ID
   * @access Admin only
   * @param id The ID of the flight to remove
   * @returns A message indicating that the flight has been removed
   */

  @Can(AdminPolicy, 'manage')
  @Delete(':id')
  removeFlight(@Param('id', ParseIntPipe) id: number) {
    return this.flightsService.remove(id);
  }
}

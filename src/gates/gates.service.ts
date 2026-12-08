import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateGateDto } from './dto/CreateGateDto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Gate } from './gates.entity.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { Airport } from '../airport/airport.entity.js';

@Injectable()
export class GatesService {

    constructor(
        @InjectRepository(Gate) private readonly gatesRepository: Repository<Gate>,
        @InjectRepository(Airport) private readonly airportRepository: Repository<Airport>
    ) {}

    


    async findAll() {
        return await this.gatesRepository.find({relations: { airport: true , departureFlights: true, arrivalFlights: true,}});
    }

    async findOne(id: number) {
        return await this.gatesRepository.findOne({ where: { id } });
    }

    async create(dto: CreateGateDto) {
        const airport = await this.airportRepository.findOne({ where: { id: dto.airportId } });
        const gateExistsAtThisAirport = await this.gatesRepository.findOne({ where: { name: dto.name, airport:{id: dto.airportId} } });
        if (!airport) {
            
            throw new NotFoundException(`Airport with id ${dto.airportId} not found`);
        }
        if (gateExistsAtThisAirport) {
            throw new ConflictException(`Gate with name ${dto.name} already exists at this airport`);
        }

        const gate = this.gatesRepository.create({ ...dto, airport });
        console.log('Creating gate:', gate);
        return await this.gatesRepository.save(gate);
    }

    async update(id: number, gate: any) {
        await this.gatesRepository.update({ id }, gate);
        return await this.gatesRepository.findOne({ where: { id } });
    }

    async remove(id: number) {
        await this.gatesRepository.delete({ id });
    }

    
}
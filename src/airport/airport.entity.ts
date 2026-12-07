import * as typeorm from 'typeorm';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
import { Gate } from '../gates/gates.entity.js';


@typeorm.Entity()
export class Airport {
  @typeorm.PrimaryGeneratedColumn() 
  id: number;

  @typeorm.Column() 
  name: string;

  @typeorm.Column({ length: 3, unique: true }) 
  code: string;

  @typeorm.Column() 
  city: string;

  @typeorm.Column() 
  country: string;

  @typeorm.ManyToMany(() => Aircraft, aircraft => aircraft.airports)
  aircraft: Aircraft[];

  @typeorm.OneToMany(() => Gate, gate => gate.airport)
  gates: typeorm.Relation<Gate[]>;


}

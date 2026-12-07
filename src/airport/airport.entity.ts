import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
@Entity()
export class Airport {
  @PrimaryGeneratedColumn() 
  id: number;

  @Column() 
  name: string;

  @Column({ length: 3, unique: true }) 
  code: string;

  @Column() 
  city: string;

  @Column() 
  country: string;

  @ManyToMany(() => Aircraft, aircraft => aircraft.airports)
  aircraft: Aircraft[];
}

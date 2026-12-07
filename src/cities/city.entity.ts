import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Airport } from '../airport/airport.entity.js';
import { Passenger } from '../passengers/passenger.entity.js';

@Entity()
export class City {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  provinceOrState: string;

  @Column()
  country: string;

  @Column()
  population: number;

  @OneToMany(() => Airport, airport => airport.city)
  airports: Relation<Airport[]>;

  @OneToMany(() => Passenger, passenger => passenger.city)
  passengers: Relation<Passenger[]>;
}

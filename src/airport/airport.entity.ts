import { Column, Entity, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Aircraft } from '../aircrafts/aircraft.entity.js';
import { Gate } from '../gates/gates.entity.js';
import { City } from '../cities/city.entity.js';
import { Flight } from '../flights/flights.entity.js';

@Entity()
export class Airport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ length: 3, unique: true })
  code: string;

  @Column()
  country: string;

  @ManyToMany(() => Aircraft, aircraft => aircraft.airports)
  aircraft: Aircraft[];

  @OneToMany(() => Gate, gate => gate.airport)
  gates: Relation<Gate[]>;

  @ManyToOne(() => City, city => city.airports, { nullable: false })
  city: Relation<City>;

  @OneToMany(() => Flight, flight => flight.departureAirport)
  departureFlights: Relation<Flight[]>;

  @OneToMany(() => Flight, flight => flight.arrivalAirport)
  arrivalFlights: Relation<Flight[]>;
}

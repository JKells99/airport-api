import { Column, Entity, IsNull, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Airport } from "../airport/airport.entity.js";
import { Aircraft } from "../aircrafts/aircraft.entity.js";
import { Passenger } from "../passengers/passenger.entity.js";
import { Gate } from "../gates/gates.entity.js";

/**
 * Represents a flight in the system.
 * @description This entity defines the structure of a flight, including its flight number, departure and arrival times, associated airports and gates, status, aircraft, and passengers.
 */

@Entity()
export class Flight {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    flightNumber: string;

    @Column()
    departureTime: Date;

    @Column()
    arrivalTime: Date;

    @ManyToOne(() => Airport, airport => airport.departureFlights, { nullable: false })
    departureAirport: Relation<Airport>;

    @ManyToOne(() => Gate, gate => gate.departureFlights, { nullable: false })
    departureGate: Relation<Gate>;

    @ManyToOne(() => Airport, airport => airport.arrivalFlights, { nullable: false })
    arrivalAirport: Relation<Airport>;

    @ManyToOne(() => Gate, gate => gate.arrivalFlights, { nullable: false })
    arrivalGate: Relation<Gate>;

    @Column({ default: 'scheduled' })
    status: string;

    @ManyToOne(() => Aircraft, { nullable: false })
    @JoinColumn()
    aircraft: Relation<Aircraft>;

    @OneToMany(() => Passenger, passenger => passenger.flight,{ nullable: true })
    passengers: Relation<Passenger[]>;
}
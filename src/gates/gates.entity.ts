import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn }from "typeorm";
import { Airport } from "../airport/airport.entity.js"
import { type Relation } from "typeorm";
import { Flight } from "../flights/flights.entity.js";



@Entity()
export class Gate {
    @PrimaryGeneratedColumn()
    id: number;
        
    @Column()
    name: string;

    @ManyToOne(() => Airport, airport => airport.gates)
    airport: Relation<Airport>;
    

    @OneToMany(() => Flight, flight => flight.departureGate)
    departureFlights: Relation<Flight[]>;

    @OneToMany(() => Flight, flight => flight.arrivalGate)
    arrivalFlights: Relation<Flight[]>;

}

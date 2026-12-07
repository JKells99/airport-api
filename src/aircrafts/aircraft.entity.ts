import { Column, Entity, JoinTable, ManyToMany, OneToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { Airport } from "../airport/airport.entity.js";
import { Flight } from "../flights/flights.entity.js";

@Entity()
export class Aircraft {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    model: string;

    @Column()
    manufacturer: string;

    @Column()
    capacity: number;

    @Column()
    range: number;

    @ManyToMany(() => Airport, airport => airport.aircraft)
    @JoinTable()
    airports: Airport[];

    @OneToOne(() => Flight, { nullable: true })
    flight: Flight;
}
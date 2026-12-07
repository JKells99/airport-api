import { Column, Entity, JoinTable, ManyToMany, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { Airport } from "../airport/airport.entity.js";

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
}
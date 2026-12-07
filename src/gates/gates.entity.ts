import * as typeorm from "typeorm";
import { Airport } from "../airport/airport.entity.js";



@typeorm.Entity()
export class Gate {
    @typeorm.PrimaryGeneratedColumn()
    id: number;

    @typeorm.Column()
    name: string;

    @typeorm.ManyToOne(() => Airport, airport => airport.gates)
    airport: typeorm.Relation<Airport>;
}
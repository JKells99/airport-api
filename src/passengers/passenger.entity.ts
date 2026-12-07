import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { City } from '../cities/city.entity.js';
import { Flight } from '../flights/flights.entity.js';

@Entity()
export class Passenger {
  @PrimaryGeneratedColumn()
  id: number;
    
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phoneNumber: string;

  @ManyToOne(() => City, city => city.passengers, { nullable: false })
  city: Relation<City>;

  @ManyToOne(() => Flight, flight => flight.passengers, { nullable: true })
  flight: Relation<Flight> | null;
}


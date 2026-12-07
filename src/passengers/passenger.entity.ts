import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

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
}



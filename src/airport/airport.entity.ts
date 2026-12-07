import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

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
}

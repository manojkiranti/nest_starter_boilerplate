import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'designations' })
export class DesignationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;
}

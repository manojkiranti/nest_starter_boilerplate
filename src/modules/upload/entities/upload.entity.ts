import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('uploads')
export class Upload {
  @PrimaryGeneratedColumn()
  id: string;

  @Column()
  originalName: string;

  @Column()
  url: string;

  @Column({ nullable: true })
  uploadedBy?: string;

  @Column({ nullable: true })
  sourceModule?: string;

  @CreateDateColumn()
  createdAt: Date;
}

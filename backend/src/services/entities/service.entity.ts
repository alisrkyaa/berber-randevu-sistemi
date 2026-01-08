// src/services/entities/service.entity.ts

import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, ManyToOne } from 'typeorm'; // ManyToOne ekli mi?
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Category } from '../../categories/entities/category.entity'; // Import yolu doğru mu?

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  price: number;

  @Column()
  duration: number;

  @ManyToMany(() => Appointment, (appointment) => appointment.services)
  appointments: Appointment[];

  // 👇 İŞTE BURASI EKSİK VEYA HATALI OLABİLİR 👇
  @ManyToOne(() => Category, (category) => category.services, { onDelete: 'SET NULL' })
  category: Category;
}
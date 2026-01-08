import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinTable, ManyToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Service } from '../../services/entities/service.entity'; // <-- YENİ EKLENDİ

@Entity()
export class Appointment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  date: Date;

  @Column({ default: 'pending' })
  status: string;

  // Randevunun sahibi olan kullanıcı
  @ManyToOne(() => User, (user) => user.appointments, { onDelete: 'CASCADE' })
  user: User;

  // Randevunun birden fazla servisi olabilir (Many-to-Many ilişkisi)
  @ManyToMany(() => Service, (service) => service.appointments)
  @JoinTable() // <-- İlişki tablosunu bu tarafta oluşturuyoruz
  services: Service[]; // <-- EKSİK OLAN ALAN BUYDU
}
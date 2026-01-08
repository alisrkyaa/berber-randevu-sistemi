import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Profile } from './profile.entity'; // <-- Bunu import etmeyi unutma

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  fullName: string;

  @Column({ default: 'customer' })
  role: string;

  // Randevu ilişkisi (Aynen kalıyor)
  @OneToMany(() => Appointment, (appointment) => appointment.user)
  appointments: Appointment[];

  // YENİ EKLENEN 1:1 İLİŞKİ
  // cascade: true sayesinde User silinirse Profili de silinir.
  @OneToOne(() => Profile, (profile) => profile.user, { cascade: true })
  @JoinColumn() // Bu decorator, users tablosuna 'profileId' sütunu ekler
  profile: Profile;
}
import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class Profile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  bio: string; // Berberler için kısa açıklama alanı

  @Column({ nullable: true })
  address: string;

  // 1:1 İlişki: Bir profil sadece bir kullanıcıya aittir
  @OneToOne(() => User, (user) => user.profile)
  user: User;
}
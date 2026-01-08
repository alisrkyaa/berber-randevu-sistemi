import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Service } from '../../services/entities/service.entity';

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string; // Örn: "Saç İşlemleri"

  // Bir kategorinin birden çok hizmeti olabilir (Saç -> Kesim, Yıkama, Boya)
  @OneToMany(() => Service, (service) => service.category)
  services: Service[];
}
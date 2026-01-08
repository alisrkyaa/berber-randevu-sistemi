import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // 1. Yeni Kullanıcı Oluşturma (Register)
  async create(createUserDto: any) {
    const newUser = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(newUser);
  }

  // 2. Tüm Kullanıcıları Getirme
  findAll() {
    return this.usersRepository.find();
  }

  // 3. ID ile Tek Kullanıcı Bulma (Controller'ın istediği bu!)
  findOne(id: number) {
    return this.usersRepository.findOne({ where: { id } });
  }

  // 4. Email ile Bulma (Auth için lazım)
  async findOneByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  // 5. Güncelleme
  update(id: number, updateUserDto: any) {
    return this.usersRepository.update(id, updateUserDto);
  }

  // 6. Silme
  remove(id: number) {
    return this.usersRepository.delete(id);
  }
}
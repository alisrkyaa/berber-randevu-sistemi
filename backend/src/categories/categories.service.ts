import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  // Tüm kategorileri getiren fonksiyon
  findAll() {
    return this.categoryRepository.find();
  }

  // (İstersen) Tek bir kategori bulma
  findOne(id: number) {
    return this.categoryRepository.findOneBy({ id });
  }
}
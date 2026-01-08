import { Controller, Get, Param } from '@nestjs/common';
import { CategoriesService } from './categories.service';

@Controller('categories') // 👈 İşte o adres burası!
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get() // GET /categories isteği gelince burası çalışır
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id') // GET /categories/1 gibi istekler için
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(+id);
  }
}
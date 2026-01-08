import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { Category } from './entities/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Category])], // Tabloyu içeri al
  controllers: [CategoriesController], // Kapıyı tanıt
  providers: [CategoriesService], // İşçiyi tanıt
  exports: [CategoriesService], // Başka modüller kullanabilsin diye dışa aç
})
export class CategoriesModule {}
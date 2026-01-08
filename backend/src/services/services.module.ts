import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // <-- EKLENDİ
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { Service } from './entities/service.entity'; // <-- Entity dosyanın yolu
import { Category } from 'src/categories/entities/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Service,Category])], // <-- TABLOYU TANITTIK
  controllers: [ServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
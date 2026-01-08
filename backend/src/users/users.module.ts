import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Profile } from './entities/profile.entity'; // Profile entity'si

@Module({
  // Tabloları buraya tanıtıyoruz
  imports: [TypeOrmModule.forFeature([User, Profile])], 
  
  controllers: [UsersController],
  
  providers: [UsersService],
  
  // 👇 İŞTE BU SATIR EKSİK OLDUĞU İÇİN AUTH MODULE HATA VERİYOR!
  exports: [UsersService], 
})
export class UsersModule {}
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './jwt.strategy'; // <-- Bunu import etmeyi unutma!

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({
      // 👇 BURADAKİ YAZIYA DİKKAT ET
      secret: 'berber-app-gizli-anahtar-2025', 
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [AuthController],
  // 👇 BURASI ÇOK ÖNEMLİ: JwtStrategy burada yazılı mı?
  providers: [AuthService, JwtStrategy], 
})
export class AuthModule {}
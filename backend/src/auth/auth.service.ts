import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  
  async signIn(email: string, pass: string) {
    const user = await this.usersService.findOneByEmail(email);

    
    if (!user || user.password !== pass) {
      throw new UnauthorizedException('Email veya şifre hatalı!');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
  token: await this.jwtService.signAsync(payload), 
  user: { id: user.id, fullName: user.fullName, role: user.role }
};
  }

  
  async signUp(registerDto: any) {
    
    return this.usersService.create({
      ...registerDto,
      password: registerDto.password,
    });
  }
}
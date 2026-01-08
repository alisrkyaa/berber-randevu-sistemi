import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateAppointmentDto {
  @IsNotEmpty()
  @IsNumber()
  userId: number; // Hata veren kısım burasıydı

  @IsNotEmpty()
  @IsDateString()
  date: string; // Tarih verisi

  @IsOptional()
  @IsNumber()
  serviceId?: number; // Frontend'den seçilen hizmetin ID'si

  @IsOptional()
  @IsString()
  status?: string; // pending, confirmed vs.
}
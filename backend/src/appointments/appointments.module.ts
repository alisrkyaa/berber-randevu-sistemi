import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // <-- EKLENDİ
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { Appointment } from './entities/appointment.entity'; // <-- Entity dosyanın yolu (kontrol et)

@Module({
  imports: [TypeOrmModule.forFeature([Appointment])], // <-- BU SATIR ÇOK ÖNEMLİ
  controllers: [AppointmentsController],
  providers: [AppointmentsService],
})
export class AppointmentsModule {}
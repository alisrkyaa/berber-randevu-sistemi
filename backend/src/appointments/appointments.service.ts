import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, Between } from 'typeorm'; // Between eklendi
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
  ) {}

  // 1. Randevu Oluşturma
  async create(createAppointmentDto: CreateAppointmentDto) {
    // A) Tarih Hesaplamaları
    const requestedDate = new Date(createAppointmentDto.date);
    const durationInMs = 60 * 60 * 1000; // 1 Saatlik süre (Milisaniye cinsinden)
    
    // Çakışma Kontrol Aralığı:
    // İstenen saatin 59 dk öncesi ile 59 dk sonrasına bakıyoruz.
    // Örnek: 19:00 istendiyse, 18:01 ile 19:59 arasında başka kayıt var mı?
    const startTime = new Date(requestedDate.getTime() - durationInMs + 1000); 
    const endTime = new Date(requestedDate.getTime() + durationInMs - 1000);

    // B) KONTROL: Bu zaman aralığında (İPTAL EDİLMEMİŞ) randevu var mı?
    const existingAppointment = await this.appointmentRepository.findOne({
      where: {
        date: Between(startTime, endTime), // <--- İşte sihirli değnek burası!
        status: Not('cancelled'),
      },
    });

    // C) Eğer çakışan varsa HATA fırlat
    if (existingAppointment) {
      const existingTime = new Date(existingAppointment.date).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'});
      throw new BadRequestException(`Seçtiğiniz saat, ${existingTime} randevusu ile çakışıyor. Lütfen en az 1 saat ara verin.`);
    }

    // D) Yoksa KAYDET
    const newAppointment = this.appointmentRepository.create({
      date: createAppointmentDto.date,
      status: createAppointmentDto.status || 'pending',
      user: { id: createAppointmentDto.userId } as any,
      services: createAppointmentDto.serviceId ? [{ id: createAppointmentDto.serviceId }] as any : [],
    });

    return await this.appointmentRepository.save(newAppointment);
  }

  // 2. Tümünü Listeleme
  async findAll() {
    return await this.appointmentRepository.find({
      relations: ['user', 'services'],
      order: { date: 'DESC' }
    });
  }

  // 3. Tekil Bulma
  async findOne(id: number) {
    return await this.appointmentRepository.findOne({ 
      where: { id },
      relations: ['user', 'services'] 
    });
  }

  // 4. Güncelleme
  async update(id: number, updateAppointmentDto: UpdateAppointmentDto) {
    await this.appointmentRepository.update(id, updateAppointmentDto);
    return this.findOne(id);
  }

  // 5. Silme
  async remove(id: number) {
    return await this.appointmentRepository.delete(id);
  }
}
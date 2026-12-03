import { ConflictException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  listSpaces() {
    return this.prisma.space.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const space = await this.prisma.space.findFirst({ where: { id: dto.spaceId, isActive: true } });
    if (!space) throw new NotFoundException('Selected library space does not exist or is inactive.');
    const startAt = new Date(`${dto.date}T${dto.startTime}:00`);
    const endAt = new Date(`${dto.date}T${dto.endTime}:00`);
    if (!Number.isFinite(startAt.getTime()) || !Number.isFinite(endAt.getTime()) || endAt <= startAt) {
      throw new BadRequestException('Booking end time must be later than start time.');
    }
    if (startAt <= new Date()) throw new BadRequestException('Bookings must start in the future.');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const conflict = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            status: { not: BookingStatus.CANCELLED },
            startsAt: { lt: endAt },
            endsAt: { gt: startAt },
          },
        });
        if (conflict) throw new ConflictException('This space is already booked for part or all of that time.');
        return tx.booking.create({
          data: { userId, spaceId: dto.spaceId, startsAt: startAt, endsAt: endAt },
          include: { space: true, user: { select: { id: true, name: true, email: true } } },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('This space was just reserved by another user. Please choose another time.');
      }
      throw error;
    }
  }

  listAll() {
    return this.prisma.booking.findMany({
      orderBy: { startAt: 'desc' },
      include: { space: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found.');
    return this.prisma.booking.update({ where: { id }, data: { status }, include: { space: true, user: { select: { id: true, name: true, email: true } } } });
  }
}

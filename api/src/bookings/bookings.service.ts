import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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
    const startsAt = new Date(`${dto.date}T${dto.startTime}:00`);
    const endsAt = new Date(`${dto.date}T${dto.endTime}:00`);
    if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
      throw new BadRequestException('Booking end time must be later than start time.');
    }
    if (startsAt <= new Date()) throw new BadRequestException('Bookings must start in the future.');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const conflict = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            status: { notIn: [BookingStatus.CANCELLED, BookingStatus.REJECTED] },
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
          },
        });
        if (conflict) throw new ConflictException('This space is already booked for part or all of that time.');
        return tx.booking.create({
          data: { userId, spaceId: dto.spaceId, startsAt, endsAt },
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
      orderBy: { startsAt: 'asc' },
      include: { space: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found.');
    const allowed: Record<BookingStatus, BookingStatus[]> = {
      [BookingStatus.PENDING]: [BookingStatus.APPROVED, BookingStatus.REJECTED, BookingStatus.CANCELLED],
      [BookingStatus.APPROVED]: [BookingStatus.CANCELLED],
      [BookingStatus.REJECTED]: [],
      [BookingStatus.CANCELLED]: [],
    };
    if (booking.status !== status && !allowed[booking.status].includes(status)) {
      throw new BadRequestException(`Cannot change a ${booking.status} booking to ${status}.`);
    }
    return this.prisma.booking.update({ where: { id }, data: { status }, include: { space: true, user: { select: { id: true, name: true, email: true } } } });
  }
}

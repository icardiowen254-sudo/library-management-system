import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const FINE_RATE_PER_DAY = Number(process.env.FINE_RATE_PER_DAY || 50);

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = [...new Set(dto.bookIds)];
    if (!ids.length) throw new BadRequestException('Select at least one book.');
    if (ids.length !== dto.bookIds.length) throw new BadRequestException('A book may only appear once in a request.');

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : new Date(Date.now() + 14 * 86_400_000);
    if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) throw new BadRequestException('Due date must be in the future.');

    return this.prisma.$transaction(async (tx) => {
      const books = await tx.book.findMany({ where: { id: { in: ids } } });
      if (books.length !== ids.length) throw new NotFoundException('One or more selected books do not exist.');
      const unavailable = books.filter((book) => book.availableCopies < 1);
      if (unavailable.length) throw new BadRequestException(`Unavailable books: ${unavailable.map((book) => book.title).join(', ')}`);

      return tx.borrowRequest.create({
        data: { userId, dueDate, items: { create: ids.map((bookId) => ({ bookId })) } },
        include: { user: { select: { id: true, name: true, email: true } }, items: { include: { book: true } } },
      });
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' },
      include: { items: { include: { book: true } } },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } }, items: { include: { book: true } } },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({ where: { id }, include: { items: true } });
      if (!request) throw new NotFoundException('Borrow request not found.');
      if (request.status === status) return request;
      const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
        [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.BORROWED, BorrowStatus.REJECTED],
        [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
        [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
        [BorrowStatus.RETURNED]: [],
        [BorrowStatus.REJECTED]: [],
      };
      if (!allowedTransitions[request.status].includes(status)) {
        throw new BadRequestException(`Cannot change a ${request.status} request to ${status}.`);
      }

      if (status === BorrowStatus.BORROWED) {
        if (request.status !== BorrowStatus.REQUESTED && request.status !== BorrowStatus.APPROVED) {
          throw new BadRequestException('Only requested or approved requests can be marked as borrowed.');
        }
        for (const item of request.items) {
          const result = await tx.book.updateMany({
            where: { id: item.bookId, availableCopies: { gt: 0 } },
            data: { availableCopies: { decrement: 1 } },
          });
          if (result.count !== 1) throw new BadRequestException('A requested book is no longer available.');
        }
      }

      if (status === BorrowStatus.RETURNED) {
        if (request.status !== BorrowStatus.BORROWED) throw new BadRequestException('Only borrowed requests can be returned.');
        const returnedAt = new Date();
        const fineAmount = calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY);
        for (const item of request.items) {
          await tx.book.update({ where: { id: item.bookId }, data: { availableCopies: { increment: 1 } } });
        }
        return tx.borrowRequest.update({
          where: { id }, data: { status, returnedAt, fineAmount },
          include: { user: { select: { id: true, name: true, email: true } }, items: { include: { book: true } } },
        });
      }

      if (status === BorrowStatus.REJECTED && request.status !== BorrowStatus.REQUESTED && request.status !== BorrowStatus.APPROVED) {
        throw new BadRequestException('Only requested or approved requests can be rejected.');
      }

      return tx.borrowRequest.update({
        where: { id }, data: { status },
        include: { user: { select: { id: true, name: true, email: true } }, items: { include: { book: true } } },
      });
    });
  }
}

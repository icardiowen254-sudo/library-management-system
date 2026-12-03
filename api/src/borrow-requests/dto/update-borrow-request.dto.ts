import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsOptional()
  @IsDateString()
  returnedAt?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

import { ArrayMinSize, IsArray, IsInt, IsOptional, IsDateString } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  bookIds: number[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

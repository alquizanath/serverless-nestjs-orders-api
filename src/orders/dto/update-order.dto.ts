import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateOrderDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  itemName?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;
}

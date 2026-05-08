import { IsInt, IsString, Min, MinLength } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @MinLength(2)
  itemName: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

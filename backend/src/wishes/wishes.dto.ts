import { IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsString, MaxLength } from 'class-validator';

export class CreateWishDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  author?: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  @IsString({ message: 'Lời chúc phải là chuỗi văn bản' })
  @IsNotEmpty({ message: 'Lời chúc không được để trống' })
  @MaxLength(2000, { message: 'Lời chúc không được vượt quá 2000 ký tự' })
  message: string;

  @IsOptional()
  @IsString()
  @MaxLength(4_500_000)
  cardImageData?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  cardImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  theme?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  icon?: string;

  @IsOptional()
  @IsNumber()
  positionX?: number;

  @IsOptional()
  @IsNumber()
  positionY?: number;

  @IsOptional()
  @IsNumber()
  positionZ?: number;

  @IsOptional()
  @IsNumber()
  normalX?: number;

  @IsOptional()
  @IsNumber()
  normalY?: number;

  @IsOptional()
  @IsNumber()
  normalZ?: number;
}


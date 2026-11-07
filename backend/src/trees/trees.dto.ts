import { IsNotEmpty, Matches, IsOptional, IsString, MaxLength, IsBoolean, IsIn, IsInt, Min, Max } from 'class-validator';

export class CreateTreeDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên cây thông không được để trống' })
  @MaxLength(30, { message: 'Tên cây thông không được vượt quá 30 ký tự' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Slug không được để trống' })
  @MaxLength(30, { message: 'Slug không được vượt quá 30 ký tự' })
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug chỉ bao gồm chữ thường, số và dấu gạch ngang' })
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  treeStyle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  starColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  lightColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  musicTrack?: string;

  @IsOptional()
  @IsString()
  @IsIn(['open', 'approval_required'])
  privacyMode?: 'open' | 'approval_required';

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  accessCode?: string;

  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(50)
  maxPlayers?: number;
}

export class UpdateTreeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Tên cây thông không được để trống' })
  @MaxLength(30, { message: 'Tên cây thông không được vượt quá 30 ký tự' })
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  treeStyle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  starColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  lightColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  musicTrack?: string;

  @IsOptional()
  @IsString()
  @IsIn(['open', 'approval_required'])
  privacyMode?: 'open' | 'approval_required';

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  accessCode?: string;

  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(50)
  maxPlayers?: number;
}

import { IsEmail, IsNotEmpty, MinLength, IsOptional, Matches, Length, MaxLength, IsString } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MaxLength(254)
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Tên người dùng không được để trống' })
  @MaxLength(30, { message: 'Username không được vượt quá 30 ký tự' })
  @Matches(/^[a-zA-Z0-9_-]{3,30}$/, { message: 'Username chỉ gồm chữ, số, gạch ngang/dưới (3-30 ký tự)' })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  @MinLength(6, { message: 'Mật khẩu phải từ 6 ký tự' })
  @MaxLength(128, { message: 'Mật khẩu không được vượt quá 128 ký tự' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Tên hiển thị không được để trống' })
  @MaxLength(30, { message: 'Tên hiển thị không được vượt quá 30 ký tự' })
  displayName: string;
}

export class VerifyOtpDto {
  @IsString()
  @MaxLength(254)
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mã OTP 6 chữ số' })
  @Length(6, 6, { message: 'Mã OTP phải gồm đúng 6 chữ số' })
  otp: string;
}

export class ResendOtpDto {
  @IsString()
  @MaxLength(254)
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;
}

export class LoginDto {
  @IsString({ message: 'Tài khoản đăng nhập không hợp lệ' })
  @IsNotEmpty({ message: 'Vui lòng nhập email hoặc username' })
  @MaxLength(254, { message: 'Tài khoản đăng nhập không được vượt quá 254 ký tự' })
  login: string;

  @IsString({ message: 'Mật khẩu không hợp lệ' })
  @IsNotEmpty({ message: 'Vui lòng nhập mật khẩu' })
  @MaxLength(128, { message: 'Mật khẩu không được vượt quá 128 ký tự' })
  password: string;
}

export class SupabaseOAuthDto {
  @IsString({ message: 'Thiếu accessToken xác thực OAuth' })
  @IsNotEmpty({ message: 'Thiếu accessToken xác thực OAuth' })
  @MaxLength(4096)
  accessToken: string;

  @IsOptional()
  @IsString()
  @MaxLength(254)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  avatarUrl?: string;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(4096)
  refreshToken: string;
}

import { IsNotEmpty, IsString, IsUUID, Length } from 'class-validator';

export class LoginDto {
  @IsUUID()
  clinicId!: string;

  @IsString()
  @Length(4, 36)
  memberId!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}


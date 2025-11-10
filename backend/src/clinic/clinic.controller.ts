import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ClinicService } from './clinic.service';
import { SignupClinicDto } from './dto/signup-clinic.dto';

@Controller('clinic')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signupClinic(@Body() payload: SignupClinicDto) {
    return this.clinicService.signupClinic(payload);
  }
}


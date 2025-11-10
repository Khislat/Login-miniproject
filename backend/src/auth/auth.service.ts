import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async login(payload: LoginDto) {
    const client = this.supabaseService.getClient();
    const { clinicId, memberId, password } = payload;

    const { data: member, error } = await client
      .from('clinic_members')
      .select('id, clinic_id, role, member_code, password_hash')
      .eq('clinic_id', clinicId)
      .eq('member_code', memberId)
      .maybeSingle();

    if (error) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (!member) {
      throw new NotFoundException('Clinic member not found.');
    }

    if (password !== member.password_hash) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const { data: clinic, error: clinicError } = await client
      .from('clinics')
      .select('id, name')
      .eq('id', member.clinic_id)
      .maybeSingle();

    if (clinicError || !clinic) {
      throw new NotFoundException('Clinic not found.');
    }

    return {
      message: 'U successfully login',
      clinic: {
        id: clinic.id,
        name: clinic.name,
      },
      member: {
        id: member.id,
        role: member.role,
        memberId: member.member_code,
      },
    };
  }
}

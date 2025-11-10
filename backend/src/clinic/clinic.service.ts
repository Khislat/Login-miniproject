import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { randomUUID, randomBytes } from 'crypto';
import { SupabaseService } from '../supabase/supabase.service';
import { SignupClinicDto } from './dto/signup-clinic.dto';

interface GeneratedCredential {
  role: 'owner' | 'staff' | 'worker';
  memberId: string;
  password: string;
}

@Injectable()
export class ClinicService {
  private readonly logger = new Logger(ClinicService.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  async signupClinic(payload: SignupClinicDto) {
    const client = this.supabaseService.getClient();
    const clinicId = randomUUID();

    const { data: clinic, error: clinicError } = await client
      .from('clinics')
      .insert({
        id: clinicId,
        name: payload.name,
        email: payload.email,
        phone: payload.phone ?? null,
        address: payload.address ?? null,
      })
      .select('*')
      .single();

    if (clinicError) {
      this.logger.error(`Failed to create clinic: ${clinicError.message}`, clinicError);
      throw new InternalServerErrorException('Unable to create clinic at this time.');
    }

    const credentials = this.generateRoleCredentials();
    const memberRows = credentials.map((credential) => ({
      id: randomUUID(),
      clinic_id: clinicId,
      role: credential.role,
      member_code: credential.memberId,
      password_hash: credential.password,
    }));

    const { error: membersError } = await client
      .from('clinic_members')
      .insert(memberRows)
      .select('*');

    if (membersError) {
      this.logger.error(`Failed to create clinic members: ${membersError.message}`, membersError);
      await client.from('clinics').delete().eq('id', clinicId);
      throw new InternalServerErrorException('Unable to create clinic members at this time.');
    }

    return {
      clinic: {
        id: clinic.id,
        name: clinic.name,
        email: clinic.email,
      },
      members: credentials.map(({ role, memberId, password }) => ({
        role,
        memberId,
        password,
      })),
    };
  }

  private generateRoleCredentials(): GeneratedCredential[] {
    const roles: Array<'owner' | 'staff' | 'worker'> = ['owner', 'staff', 'worker'];
    return roles.map((role) => {
      const memberId = randomUUID().split('-')[0];
      const password = this.generatePassword();
      return {
        role,
        memberId,
        password,
      };
    });
  }

  private generatePassword(length = 12) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    const random = randomBytes(length);
    const passwordArray = Array.from({ length }, (_, index) => {
      const charIndex = random[index] % chars.length;
      return chars[charIndex];
    });
    return passwordArray.join('');
  }
}


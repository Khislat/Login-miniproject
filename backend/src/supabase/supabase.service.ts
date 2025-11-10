import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import 'cross-fetch/polyfill';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client!: SupabaseClient;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const url = this.configService.get<string>('SUPABASE_URL');
    const key = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!url || !key) {
      this.logger.error(
        'Supabase credentials are missing. Please ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.',
      );
      throw new Error('Supabase credentials are missing.');
    }

    this.client = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    this.logger.log('Supabase client initialized.');
  }

  getClient() {
    if (!this.client) {
      throw new Error('Supabase client not initialized yet.');
    }
    return this.client;
  }
}

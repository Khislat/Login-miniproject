import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthMessage() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}


import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { IdempotentInterceptor } from './interceptors/idempotent.interceptor';
import { BoothLockService } from './services/booth-lock.service';
import { QrCodeService } from './services/qrcode.service';

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'exhibition-management-secret',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '24h' },
    }),
  ],
  providers: [BoothLockService, QrCodeService, IdempotentInterceptor],
  exports: [JwtModule, BoothLockService, QrCodeService, IdempotentInterceptor],
})
export class CommonModule {}

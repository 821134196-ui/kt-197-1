import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BadgeController } from './badge.controller';
import { BadgeService } from './badge.service';
import { Badge } from './entities/badge.entity';
import { BadgeTypeConfig } from './entities/badge-type-config.entity';
import { BadgeBatch } from './entities/badge-batch.entity';
import { BadgeVerifyLog } from './entities/badge-verify-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Badge, BadgeTypeConfig, BadgeBatch, BadgeVerifyLog]),
  ],
  controllers: [BadgeController],
  providers: [BadgeService],
  exports: [BadgeService, TypeOrmModule],
})
export class BadgeModule {}

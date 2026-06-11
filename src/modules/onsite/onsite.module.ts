import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OnsiteController } from './onsite.controller';
import { OnsiteService } from './onsite.service';
import { CheckInRecord } from './entities/check-in-record.entity';
import { BoothInspection } from './entities/booth-inspection.entity';
import { Complaint } from './entities/complaint.entity';
import { OnsiteService as OnsiteServiceEntity } from './entities/onsite-service.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CheckInRecord, BoothInspection, Complaint, OnsiteServiceEntity]),
  ],
  controllers: [OnsiteController],
  providers: [OnsiteService],
  exports: [OnsiteService, TypeOrmModule],
})
export class OnsiteModule {}

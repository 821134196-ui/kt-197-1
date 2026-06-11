import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConstructionController } from './construction.controller';
import { ConstructionService } from './construction.service';
import { ConstructionApplication } from './entities/construction-application.entity';
import { ConstructionDrawing } from './entities/construction-drawing.entity';
import { ConstructionMaterial } from './entities/construction-material.entity';
import { ConstructionDeposit } from './entities/construction-deposit.entity';
import { ConstructionViolation } from './entities/construction-violation.entity';
import { ConstructionInspection } from './entities/construction-inspection.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ConstructionApplication,
      ConstructionDrawing,
      ConstructionMaterial,
      ConstructionDeposit,
      ConstructionViolation,
      ConstructionInspection,
    ]),
  ],
  controllers: [ConstructionController],
  providers: [ConstructionService],
  exports: [ConstructionService, TypeOrmModule],
})
export class ConstructionModule {}

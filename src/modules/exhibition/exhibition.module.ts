import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExhibitionController } from './exhibition.controller';
import { BoothController } from './booth.controller';
import { ExhibitionService } from './exhibition.service';
import { BoothService } from './booth.service';
import { Exhibition } from './entities/exhibition.entity';
import { Venue } from './entities/venue.entity';
import { Hall } from './entities/hall.entity';
import { Zone } from './entities/zone.entity';
import { Booth } from './entities/booth.entity';
import { BoothMap } from './entities/booth-map.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Exhibition, Venue, Hall, Zone, Booth, BoothMap]),
  ],
  controllers: [ExhibitionController, BoothController],
  providers: [ExhibitionService, BoothService],
  exports: [ExhibitionService, BoothService, TypeOrmModule],
})
export class ExhibitionModule {}

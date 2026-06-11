import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExhibitorController } from './exhibitor.controller';
import { ExhibitorService } from './exhibitor.service';
import { Exhibitor } from './entities/exhibitor.entity';
import { Contact } from './entities/contact.entity';
import { ExhibitorCategory } from './entities/exhibitor-category.entity';
import { ExhibitorHistory } from './entities/exhibitor-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Exhibitor, Contact, ExhibitorCategory, ExhibitorHistory]),
  ],
  controllers: [ExhibitorController],
  providers: [ExhibitorService],
  exports: [ExhibitorService, TypeOrmModule],
})
export class ExhibitorModule {}

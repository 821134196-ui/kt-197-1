import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExhibitionModule } from './modules/exhibition/exhibition.module';
import { SalesModule } from './modules/sales/sales.module';
import { ExhibitorModule } from './modules/exhibitor/exhibitor.module';
import { BadgeModule } from './modules/badge/badge.module';
import { ConstructionModule } from './modules/construction/construction.module';
import { OnsiteModule } from './modules/onsite/onsite.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { AuthModule } from './modules/auth/auth.module';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: './data/exhibition.db',
      autoLoadEntities: true,
      synchronize: true,
      logging: process.env.NODE_ENV === 'development',
    }),
    CommonModule,
    AuthModule,
    ExhibitionModule,
    SalesModule,
    ExhibitorModule,
    BadgeModule,
    ConstructionModule,
    OnsiteModule,
    StatisticsModule,
  ],
})
export class AppModule {}

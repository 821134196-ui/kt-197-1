import { PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Column } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export abstract class BaseEntity {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @ApiProperty({ description: '删除时间' })
  @DeleteDateColumn({ type: 'datetime', comment: '删除时间', nullable: true })
  deletedAt?: Date;

  @ApiProperty({ description: '创建人' })
  @Column({ type: 'varchar', length: 64, comment: '创建人', nullable: true })
  createdBy?: string;

  @ApiProperty({ description: '更新人' })
  @Column({ type: 'varchar', length: 64, comment: '更新人', nullable: true })
  updatedBy?: string;
}

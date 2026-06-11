import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('sys_user')
export class User extends BaseEntity {
  @ApiProperty({ description: '用户名' })
  @Column({ type: 'varchar', length: 64, unique: true, comment: '用户名' })
  @Index()
  username: string;

  @ApiProperty({ description: '密码' })
  @Column({ type: 'varchar', length: 255, comment: '密码' })
  password: string;

  @ApiProperty({ description: '真实姓名' })
  @Column({ type: 'varchar', length: 64, comment: '真实姓名', nullable: true })
  realName?: string;

  @ApiProperty({ description: '手机号' })
  @Column({ type: 'varchar', length: 32, comment: '手机号', nullable: true })
  phone?: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ type: 'varchar', length: 128, comment: '邮箱', nullable: true })
  email?: string;

  @ApiProperty({ description: '角色', type: [String] })
  @Column({ type: 'simple-json', comment: '角色列表', default: '[]' })
  roles: string[];

  @ApiProperty({ description: '权限', type: [String] })
  @Column({ type: 'simple-json', comment: '权限列表', default: '[]' })
  permissions: string[];

  @ApiProperty({ description: '状态' })
  @Column({ type: 'boolean', default: true, comment: '是否启用' })
  enabled: boolean;
}

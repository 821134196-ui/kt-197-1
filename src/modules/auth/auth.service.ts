import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {
    this.initAdmin();
  }

  private async initAdmin() {
    const count = await this.userRepository.count();
    if (count === 0) {
      const admin = this.userRepository.create({
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        realName: '系统管理员',
        roles: ['admin'],
        permissions: ['*'],
        enabled: true,
      });
      await this.userRepository.save(admin);
      console.log('👤 默认管理员已创建: admin / admin123');
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { username: loginDto.username },
    });

    if (!user || !user.enabled) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const valid = await bcrypt.compare(loginDto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      roles: user.roles,
      permissions: user.permissions,
    });

    return {
      accessToken: token,
      tokenType: 'Bearer',
      expiresIn: 86400,
      user: {
        id: user.id,
        username: user.username,
        realName: user.realName,
        roles: user.roles,
        permissions: user.permissions,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }
    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      phone: user.phone,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
    };
  }
}

import { Injectable, BadRequestException } from '@nestjs/common';

interface BoothLock {
  boothId: string;
  orderId?: string;
  userId: string;
  lockedAt: number;
  expiresAt: number;
}

@Injectable()
export class BoothLockService {
  private locks = new Map<string, BoothLock>();
  private readonly LOCK_TIMEOUT = parseInt(process.env.BOOTH_LOCK_TIMEOUT || '300000', 10);

  async tryLock(boothId: string, userId: string, orderId?: string): Promise<boolean> {
    const existing = this.locks.get(boothId);
    const now = Date.now();

    if (existing) {
      if (existing.expiresAt < now) {
        this.locks.delete(boothId);
      } else if (existing.userId !== userId) {
        throw new BadRequestException(`展位已被锁定，剩余 ${Math.ceil((existing.expiresAt - now) / 1000)} 秒`);
      } else {
        existing.expiresAt = now + this.LOCK_TIMEOUT;
        return true;
      }
    }

    this.locks.set(boothId, {
      boothId,
      orderId,
      userId,
      lockedAt: now,
      expiresAt: now + this.LOCK_TIMEOUT,
    });

    return true;
  }

  async unlock(boothId: string, userId: string): Promise<boolean> {
    const existing = this.locks.get(boothId);
    if (existing && existing.userId === userId) {
      this.locks.delete(boothId);
      return true;
    }
    return false;
  }

  async confirmLock(boothId: string, orderId: string): Promise<boolean> {
    const existing = this.locks.get(boothId);
    if (existing) {
      existing.orderId = orderId;
      existing.expiresAt = Date.now() + this.LOCK_TIMEOUT * 6;
      return true;
    }
    return false;
  }

  async getLockStatus(boothId: string): Promise<BoothLock | null> {
    const existing = this.locks.get(boothId);
    if (existing && existing.expiresAt < Date.now()) {
      this.locks.delete(boothId);
      return null;
    }
    return existing || null;
  }

  async batchUnlock(boothIds: string[], userId: string): Promise<number> {
    let count = 0;
    for (const boothId of boothIds) {
      if (await this.unlock(boothId, userId)) {
        count++;
      }
    }
    return count;
  }

  cleanupExpired() {
    const now = Date.now();
    for (const [key, value] of this.locks) {
      if (value.expiresAt < now) {
        this.locks.delete(key);
      }
    }
  }
}

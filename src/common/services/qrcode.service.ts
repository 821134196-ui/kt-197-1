import { Injectable } from '@nestjs/common';
import * as qrcode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

export interface QrCodePayload {
  type: 'badge' | 'ticket' | 'booth';
  id: string;
  exhibitionId: string;
  timestamp: number;
  nonce: string;
}

@Injectable()
export class QrCodeService {
  async generateBadgeQrCode(badgeId: string, exhibitionId: string): Promise<{ dataUrl: string; payload: QrCodePayload }> {
    const payload: QrCodePayload = {
      type: 'badge',
      id: badgeId,
      exhibitionId,
      timestamp: Date.now(),
      nonce: uuidv4(),
    };

    const token = Buffer.from(JSON.stringify(payload)).toString('base64');
    const verifyUrl = `/api/v1/badge/verify?token=${token}`;
    const dataUrl = await qrcode.toDataURL(verifyUrl, {
      width: 256,
      margin: 1,
      color: {
        dark: '#1a1a1a',
        light: '#ffffff',
      },
    });

    return { dataUrl, payload };
  }

  async verifyQrCode(token: string): Promise<QrCodePayload | null> {
    try {
      const json = Buffer.from(token, 'base64').toString('utf-8');
      const payload = JSON.parse(json) as QrCodePayload;

      if (!payload.type || !payload.id || !payload.exhibitionId) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  async generateBatchQrCodes(items: Array<{ id: string; exhibitionId: string }>): Promise<Array<{ id: string; dataUrl: string; payload: QrCodePayload }>> {
    const results = [];
    for (const item of items) {
      const result = await this.generateBadgeQrCode(item.id, item.exhibitionId);
      results.push({
        id: item.id,
        dataUrl: result.dataUrl,
        payload: result.payload,
      });
    }
    return results;
  }
}

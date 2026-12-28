import crypto from 'crypto';
import type { Response } from 'express';

export * from '../utils.js';

export const hasher = {
  /**
   * 一个简单的加密，解密工具
   */
  create(key: Buffer) {
    return {
      /**
       * @param ciphertext 完整密文（包含 IV）
       */
      decrypt(ciphertext: string): string {
        if (!ciphertext) return '';
        const buffer = Buffer.from(ciphertext, 'base64');
        // 前 16 字节为 IV
        const iv = buffer.subarray(0, 16);
        const encrypted = buffer.subarray(16);
        const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv);
        let decrypted = decipher.update(encrypted, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
      },
      /**
       * @param plaintext 明文
       */
      encrypt(plaintext: string): string {
        if (!plaintext) return '';

        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);

        const encrypted = Buffer.concat([
          cipher.update(plaintext, 'utf8'),
          cipher.final(),
        ]);

        return Buffer.concat([iv, encrypted]).toString('base64');
      },
    };
  },
  generateKey(text: string, salt: string) {
    return crypto.pbkdf2Sync(text, salt, 100000, 16, 'sha256');
  },
};

export const sse = {
  async pack(
    response: Response,
    content: AsyncIterable<any>,
    signal?: AbortSignal,
  ) {
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.flushHeaders();

    try {
      for await (const event of content) {
        if (signal?.aborted || response.destroyed) break;
        response.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } finally {
      if (!response.destroyed) {
        response.end();
      }
    }
  },
};

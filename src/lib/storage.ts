import fs from 'fs';
import path from 'path';

export interface UploadResult {
  url: string;
  storagePath: string;
  sizeBytes: number;
  mimeType: string;
}

export interface StorageProvider {
  saveFile(buffer: Buffer, originalFilename: string, mimeType: string): Promise<UploadResult>;
  deleteFile(storagePath: string): Promise<void>;
  getFileBuffer(storagePath: string): Promise<Buffer | null>;
}

import { generateSafeFilename } from './file-validator';

class LocalDiskStorageProvider implements StorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(buffer: Buffer, originalFilename: string, mimeType: string): Promise<UploadResult> {
    const finalFilename = generateSafeFilename(originalFilename);
    const destinationPath = path.join(this.uploadDir, finalFilename);

    await fs.promises.writeFile(destinationPath, buffer);

    return {
      url: `/uploads/${finalFilename}`,
      storagePath: destinationPath,
      sizeBytes: buffer.length,
      mimeType,
    };
  }

  async deleteFile(storagePath: string): Promise<void> {
    try {
      if (fs.existsSync(storagePath)) {
        await fs.promises.unlink(storagePath);
      }
    } catch (err) {
      console.error('Failed to delete file from local storage:', err);
    }
  }

  async getFileBuffer(storagePath: string): Promise<Buffer | null> {
    try {
      if (fs.existsSync(storagePath)) {
        return await fs.promises.readFile(storagePath);
      }
      return null;
    } catch (err) {
      console.error('Failed to read file from local storage:', err);
      return null;
    }
  }
}

// Global storage singleton: default to LocalDiskStorageProvider
// Can easily be configured to S3StorageProvider via environment variable
export const storage: StorageProvider = new LocalDiskStorageProvider();

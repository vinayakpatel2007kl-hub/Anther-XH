/**
 * File signature (magic bytes) and payload validation for AntherXH uploads.
 * Ensures uploaded binary payloads match their declared file extensions.
 */

export interface ValidationResult {
  valid: boolean;
  detectedType?: string;
  error?: string;
}

export function validateFileSignature(buffer: Buffer, declaredExtension: string): ValidationResult {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: 'Empty file payload.' };
  }

  const ext = declaredExtension.toLowerCase().replace(/^\./, '');

  // Magic bytes definitions
  const isPdf = buffer.length >= 4 && buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46; // %PDF
  const isPng = buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47; // \x89PNG
  const isJpg = buffer.length >= 3 && buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF; // JPEG
  const isGif = buffer.length >= 4 && buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38; // GIF8
  const isZip = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4B && (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07); // PK (ZIP / DOCX)
  const isWebp = buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  const isTiff = buffer.length >= 4 && ((buffer[0] === 0x49 && buffer[1] === 0x49 && buffer[2] === 0x2A && buffer[3] === 0x00) || (buffer[0] === 0x4D && buffer[1] === 0x4D && buffer[2] === 0x00 && buffer[3] === 0x2A));
  const isNetCdf = buffer.length >= 4 && (buffer.toString('ascii', 0, 3) === 'CDF' || (buffer[0] === 0x89 && buffer.toString('ascii', 1, 4) === 'HDF'));
  const isMp4 = buffer.length >= 12 && (buffer.toString('ascii', 4, 8) === 'ftyp' || buffer.toString('ascii', 4, 8) === 'moov');

  // Verify declared extension against detected file signature
  switch (ext) {
    case 'pdf':
      if (!isPdf) return { valid: false, error: 'File header does not match PDF signature (%PDF).' };
      return { valid: true, detectedType: 'application/pdf' };

    case 'png':
      if (!isPng) return { valid: false, error: 'File header does not match PNG signature.' };
      return { valid: true, detectedType: 'image/png' };

    case 'jpg':
    case 'jpeg':
      if (!isJpg) return { valid: false, error: 'File header does not match JPEG signature.' };
      return { valid: true, detectedType: 'image/jpeg' };

    case 'gif':
      if (!isGif) return { valid: false, error: 'File header does not match GIF signature.' };
      return { valid: true, detectedType: 'image/gif' };

    case 'webp':
      if (!isWebp) return { valid: false, error: 'File header does not match WebP RIFF signature.' };
      return { valid: true, detectedType: 'image/webp' };

    case 'tiff':
    case 'tif':
      if (!isTiff) return { valid: false, error: 'File header does not match TIFF signature.' };
      return { valid: true, detectedType: 'image/tiff' };

    case 'docx':
    case 'zip':
      if (!isZip) return { valid: false, error: 'File header does not match ZIP/DOCX container signature (PK).' };
      return { valid: true, detectedType: 'application/zip' };

    case 'nc':
    case 'nc4':
    case 'hdf':
    case 'h5':
      if (!isNetCdf) return { valid: false, error: 'File header does not match NetCDF / HDF signature.' };
      return { valid: true, detectedType: 'application/x-netcdf' };

    case 'mp4':
    case 'mov':
      if (!isMp4) return { valid: false, error: 'File header does not match MP4/QuickTime container signature.' };
      return { valid: true, detectedType: 'video/mp4' };

    case 'csv':
    case 'txt': {
      // Check for binary/null bytes in text files
      const sampleSize = Math.min(buffer.length, 4096);
      for (let i = 0; i < sampleSize; i++) {
        if (buffer[i] === 0x00) {
          return { valid: false, error: 'Text/CSV file contains invalid binary null bytes.' };
        }
      }
      return { valid: true, detectedType: ext === 'csv' ? 'text/csv' : 'text/plain' };
    }

    default:
      return { valid: false, error: `Unsupported file format (.${ext}).` };
  }
}

/**
 * Generates an immutable, non-guessable, path-safe storage filename.
 */
export function generateSafeFilename(declaredFilename: string): string {
  const ext = (declaredFilename.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const timestamp = Date.now();
  const randomHex = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${randomHex}.${ext}`;
}

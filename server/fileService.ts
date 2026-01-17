import { storagePut, storageGet } from './storage';

export type FileType = 'image' | 'video' | 'document' | 'audio' | 'other';

export interface FileMetadata {
  id: string;
  userId: number;
  fileName: string;
  fileType: FileType;
  mimeType: string;
  fileSize: number;
  s3Key: string;
  s3Url: string;
  uploadedAt: Date;
  description?: string;
  tags?: string[];
}

/**
 * Determinar el tipo de archivo basado en el MIME type
 */
export function getFileType(mimeType: string): FileType {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (
    mimeType.includes('pdf') ||
    mimeType.includes('document') ||
    mimeType.includes('spreadsheet') ||
    mimeType.includes('word')
  ) {
    return 'document';
  }
  return 'other';
}

/**
 * Validar archivo antes de subir
 */
export function validateFile(
  fileName: string,
  mimeType: string,
  fileSize: number,
  maxSizeBytes: number = 50 * 1024 * 1024 // 50MB por defecto
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!fileName || fileName.trim().length === 0) {
    errors.push('File name is required');
  }

  if (!mimeType || mimeType.trim().length === 0) {
    errors.push('MIME type is required');
  }

  if (fileSize <= 0) {
    errors.push('File size must be greater than 0');
  }

  if (fileSize > maxSizeBytes) {
    errors.push(`File size exceeds maximum of ${Math.round(maxSizeBytes / 1024 / 1024)}MB`);
  }

  // Validar extensión de archivo
  const allowedExtensions = [
    'jpg', 'jpeg', 'png', 'gif', 'webp', // imágenes
    'mp4', 'avi', 'mov', 'mkv', 'webm', // videos
    'mp3', 'wav', 'aac', 'ogg', 'm4a', // audio
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', // documentos
  ];

  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  if (fileExtension && !allowedExtensions.includes(fileExtension)) {
    errors.push(`File extension .${fileExtension} is not allowed`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generar clave S3 única para el archivo
 */
export function generateS3Key(userId: number, fileName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `files/${userId}/${timestamp}-${random}-${sanitizedFileName}`;
}

/**
 * Subir archivo a S3
 */
export async function uploadFile(
  userId: number,
  fileName: string,
  fileBuffer: Buffer,
  mimeType: string
): Promise<FileMetadata> {
  // Validar archivo
  const validation = validateFile(fileName, mimeType, fileBuffer.length);
  if (!validation.valid) {
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }

  // Generar clave S3
  const s3Key = generateS3Key(userId, fileName);

  // Subir a S3
  const { url } = await storagePut(s3Key, fileBuffer, mimeType);

  // Retornar metadata
  return {
    id: `file-${Date.now()}`,
    userId,
    fileName,
    fileType: getFileType(mimeType),
    mimeType,
    fileSize: fileBuffer.length,
    s3Key,
    s3Url: url,
    uploadedAt: new Date(),
  };
}

/**
 * Obtener URL presignada para descargar archivo
 */
export async function getFileDownloadUrl(s3Key: string): Promise<string> {
  const { url } = await storageGet(s3Key);
  return url;
}

/**
 * Generar nombre de archivo único
 */
export function generateUniqueFileName(originalFileName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  const parts = originalFileName.split('.');
  const extension = parts.pop();
  const baseName = parts.join('.');
  return `${baseName}-${timestamp}-${random}.${extension}`;
}

/**
 * Parsear CSV de contactos
 */
export function parseContactsCSV(csvContent: string): Array<{
  phoneNumber: string;
  name?: string;
  email?: string;
  tags?: string[];
  customFields?: Record<string, string>;
}> {
  const lines = csvContent.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];

  // Obtener encabezados
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const phoneIndex = headers.indexOf('phone') !== -1 ? headers.indexOf('phone') : headers.indexOf('phonenumber');
  const nameIndex = headers.indexOf('name');
  const emailIndex = headers.indexOf('email');
  const tagsIndex = headers.indexOf('tags');

  if (phoneIndex === -1) {
    throw new Error('CSV must contain a "phone" or "phoneNumber" column');
  }

  const contacts = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());

    if (values.length <= phoneIndex || !values[phoneIndex]) {
      continue; // Saltar líneas sin teléfono
    }

    const contact: any = {
      phoneNumber: values[phoneIndex],
    };

    if (nameIndex !== -1 && values[nameIndex]) {
      contact.name = values[nameIndex];
    }

    if (emailIndex !== -1 && values[emailIndex]) {
      contact.email = values[emailIndex];
    }

    if (tagsIndex !== -1 && values[tagsIndex]) {
      contact.tags = values[tagsIndex].split(';').map(t => t.trim());
    }

    // Campos personalizados
    const customFields: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      if (
        j !== phoneIndex &&
        j !== nameIndex &&
        j !== emailIndex &&
        j !== tagsIndex &&
        values[j]
      ) {
        customFields[headers[j]] = values[j];
      }
    }

    if (Object.keys(customFields).length > 0) {
      contact.customFields = customFields;
    }

    contacts.push(contact);
  }

  return contacts;
}

/**
 * Generar plantilla CSV de contactos
 */
export function generateContactsCSVTemplate(): string {
  return `phone,name,email,tags
+34600000000,John Doe,john@example.com,vip;customer
+34600000001,Jane Smith,jane@example.com,customer
+34600000002,Bob Johnson,bob@example.com,prospect;interested
`;
}

/**
 * Validar número de teléfono
 */
export function validatePhoneNumber(phoneNumber: string): boolean {
  // Formato básico: debe tener al menos 10 dígitos
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  return digitsOnly.length >= 10;
}

/**
 * Normalizar número de teléfono
 */
export function normalizePhoneNumber(phoneNumber: string): string {
  // Remover espacios, guiones, paréntesis
  let normalized = phoneNumber.replace(/[\s\-()]/g, '');

  // Si no comienza con +, agregar código de país (por defecto +34 para España)
  if (!normalized.startsWith('+')) {
    if (normalized.startsWith('0')) {
      normalized = normalized.substring(1);
    }
    normalized = '+34' + normalized;
  }

  return normalized;
}

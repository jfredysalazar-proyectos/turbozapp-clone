import { describe, it, expect } from 'vitest';
import {
  getFileType,
  validateFile,
  generateS3Key,
  parseContactsCSV,
  generateContactsCSVTemplate,
  validatePhoneNumber,
  normalizePhoneNumber,
} from './fileService';

describe('fileService', () => {
  describe('getFileType', () => {
    it('should identify image MIME types', () => {
      expect(getFileType('image/jpeg')).toBe('image');
      expect(getFileType('image/png')).toBe('image');
      expect(getFileType('image/gif')).toBe('image');
    });

    it('should identify video MIME types', () => {
      expect(getFileType('video/mp4')).toBe('video');
      expect(getFileType('video/avi')).toBe('video');
    });

    it('should identify audio MIME types', () => {
      expect(getFileType('audio/mpeg')).toBe('audio');
      expect(getFileType('audio/wav')).toBe('audio');
    });

    it('should identify document MIME types', () => {
      expect(getFileType('application/pdf')).toBe('document');
      expect(getFileType('application/msword')).toBe('document');
    });

    it('should return other for unknown MIME types', () => {
      expect(getFileType('application/unknown')).toBe('other');
    });
  });

  describe('validateFile', () => {
    it('should validate a valid file', () => {
      const result = validateFile('test.jpg', 'image/jpeg', 1024);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty file name', () => {
      const result = validateFile('', 'image/jpeg', 1024);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('File name is required');
    });

    it('should reject empty MIME type', () => {
      const result = validateFile('test.jpg', '', 1024);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('MIME type is required');
    });

    it('should reject zero file size', () => {
      const result = validateFile('test.jpg', 'image/jpeg', 0);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('File size must be greater than 0');
    });

    it('should reject file exceeding max size', () => {
      const result = validateFile('test.jpg', 'image/jpeg', 100 * 1024 * 1024, 50 * 1024 * 1024);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('exceeds maximum'))).toBe(true);
    });

    it('should reject invalid file extension', () => {
      const result = validateFile('test.exe', 'application/x-msdownload', 1024);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('not allowed'))).toBe(true);
    });
  });

  describe('generateS3Key', () => {
    it('should generate unique S3 keys', () => {
      const key1 = generateS3Key(1, 'test.jpg');
      const key2 = generateS3Key(1, 'test.jpg');
      expect(key1).not.toBe(key2);
    });

    it('should include user ID in key', () => {
      const key = generateS3Key(123, 'test.jpg');
      expect(key).toContain('/123/');
    });

    it('should include file name in key', () => {
      const key = generateS3Key(1, 'myfile.jpg');
      expect(key).toContain('myfile.jpg');
    });

    it('should sanitize file name', () => {
      const key = generateS3Key(1, 'my@file#.jpg');
      expect(key).toContain('my_file_.jpg');
    });
  });

  describe('parseContactsCSV', () => {
    it('should parse valid CSV', () => {
      const csv = `phone,name,email
+34600000000,John Doe,john@example.com
+34600000001,Jane Smith,jane@example.com`;

      const contacts = parseContactsCSV(csv);
      expect(contacts).toHaveLength(2);
      expect(contacts[0].phoneNumber).toBe('+34600000000');
      expect(contacts[0].name).toBe('John Doe');
      expect(contacts[0].email).toBe('john@example.com');
    });

    it('should handle tags in CSV', () => {
      const csv = `phone,name,tags
+34600000000,John,vip;customer
+34600000001,Jane,prospect`;

      const contacts = parseContactsCSV(csv);
      expect(contacts[0].tags).toEqual(['vip', 'customer']);
      expect(contacts[1].tags).toEqual(['prospect']);
    });

    it('should skip rows without phone number', () => {
      const csv = `phone,name
+34600000000,John
,Jane
+34600000001,Bob`;

      const contacts = parseContactsCSV(csv);
      expect(contacts).toHaveLength(2);
    });

    it('should handle custom fields', () => {
      const csv = `phone,name,company,position
+34600000000,John,Acme,Manager
+34600000001,Jane,TechCorp,Developer`;

      const contacts = parseContactsCSV(csv);
      expect(contacts[0].customFields).toEqual({
        company: 'Acme',
        position: 'Manager',
      });
    });

    it('should reject CSV without phone column', () => {
      const csv = `name,email
John,john@example.com`;

      expect(() => parseContactsCSV(csv)).toThrow('CSV must contain a "phone" or "phoneNumber" column');
    });
  });

  describe('generateContactsCSVTemplate', () => {
    it('should generate valid CSV template', () => {
      const template = generateContactsCSVTemplate();
      expect(template).toContain('phone');
      expect(template).toContain('name');
      expect(template).toContain('email');
      expect(template).toContain('tags');
    });

    it('should be parseable', () => {
      const template = generateContactsCSVTemplate();
      const contacts = parseContactsCSV(template);
      expect(contacts.length).toBeGreaterThan(0);
    });
  });

  describe('validatePhoneNumber', () => {
    it('should validate valid phone numbers', () => {
      expect(validatePhoneNumber('+34600000000')).toBe(true);
      expect(validatePhoneNumber('6000000000')).toBe(true); // 10 dígitoss
      expect(validatePhoneNumber('+1-555-123-4567')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(validatePhoneNumber('123')).toBe(false); // Muy corto
      expect(validatePhoneNumber('abc')).toBe(false); // No es número
      expect(validatePhoneNumber('')).toBe(false); // Vacío
      expect(validatePhoneNumber('600000000')).toBe(false); // Solo 9 dígitos
    });
  });

  describe('normalizePhoneNumber', () => {
    it('should normalize phone numbers', () => {
      expect(normalizePhoneNumber('6000000000')).toBe('+346000000000');
      expect(normalizePhoneNumber('+34 600 000 000')).toBe('+34600000000');
      expect(normalizePhoneNumber('(600) 000-000')).toBe('+34600000000');
    });

    it('should preserve international prefix', () => {
      expect(normalizePhoneNumber('+1-555-123-4567')).toBe('+15551234567');
      expect(normalizePhoneNumber('+44 20 1234 5678')).toBe('+442012345678');
    });

    it('should handle leading zero', () => {
      expect(normalizePhoneNumber('06000000000')).toBe('+346000000000');
    });
  });
});

import { describe, it, expect } from 'vitest';
import {
  validateAutoResponse,
  replaceVariablesInResponse,
} from './autoResponseService';

describe('autoResponseService', () => {
  describe('validateAutoResponse', () => {
    it('should validate a valid auto-response', () => {
      const result = validateAutoResponse('hola', 'Hola, ¿cómo estás?');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty keyword', () => {
      const result = validateAutoResponse('', 'Hola, ¿cómo estás?');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Keyword is required');
    });

    it('should reject empty response', () => {
      const result = validateAutoResponse('hola', '');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Response is required');
    });

    it('should reject keyword longer than 255 characters', () => {
      const longKeyword = 'a'.repeat(256);
      const result = validateAutoResponse(longKeyword, 'Response');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Keyword must be less than 255 characters');
    });

    it('should reject response longer than 4096 characters', () => {
      const longResponse = 'a'.repeat(4097);
      const result = validateAutoResponse('keyword', longResponse);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Response must be less than 4096 characters');
    });
  });

  describe('replaceVariablesInResponse', () => {
    it('should replace variables in response', () => {
      const response = 'Hola {{name}}, tu teléfono es {{phone}}';
      const variables = { name: 'Juan', phone: '+34600000000' };
      const result = replaceVariablesInResponse(response, variables);
      expect(result).toBe('Hola Juan, tu teléfono es +34600000000');
    });

    it('should handle multiple occurrences of the same variable', () => {
      const response = '{{greeting}} {{name}}, bienvenido {{name}}';
      const variables = { greeting: 'Hola', name: 'Juan' };
      const result = replaceVariablesInResponse(response, variables);
      expect(result).toBe('Hola Juan, bienvenido Juan');
    });

    it('should ignore variables not provided', () => {
      const response = 'Hola {{name}}, tu teléfono es {{phone}}';
      const variables = { name: 'Juan' };
      const result = replaceVariablesInResponse(response, variables);
      expect(result).toBe('Hola Juan, tu teléfono es {{phone}}');
    });

    it('should handle empty variables object', () => {
      const response = 'Hola {{name}}';
      const variables = {};
      const result = replaceVariablesInResponse(response, variables);
      expect(result).toBe('Hola {{name}}');
    });
  });
});

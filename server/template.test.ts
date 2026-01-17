import { describe, it, expect } from 'vitest';
import {
  extractVariables,
  validateTemplate,
  replaceTemplateVariables,
  generateTemplatePreview,
  validateVariablesProvided,
  suggestCategories,
  calculateTemplateStats,
  searchTemplates,
  createDefaultTemplate,
} from './templateService';

describe('templateService', () => {
  describe('extractVariables', () => {
    it('should extract variables from template', () => {
      const content = 'Hello {{name}}, welcome to {{company}}!';
      const variables = extractVariables(content);
      expect(variables).toContain('name');
      expect(variables).toContain('company');
      expect(variables).toHaveLength(2);
    });

    it('should handle multiple occurrences of same variable', () => {
      const content = 'Hello {{name}}, {{name}} is your name';
      const variables = extractVariables(content);
      expect(variables).toHaveLength(1);
      expect(variables[0]).toBe('name');
    });

    it('should return empty array for content without variables', () => {
      const content = 'Hello world, welcome!';
      const variables = extractVariables(content);
      expect(variables).toHaveLength(0);
    });

    it('should handle complex variable names', () => {
      const content = 'Hello {{user_name}}, your ID is {{user_123}}';
      const variables = extractVariables(content);
      expect(variables).toContain('user_name');
      expect(variables).toContain('user_123');
    });
  });

  describe('validateTemplate', () => {
    it('should validate a valid template', () => {
      const result = validateTemplate({
        name: 'Welcome',
        content: 'Hello {{name}}',
        type: 'text',
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject template without name', () => {
      const result = validateTemplate({
        name: '',
        content: 'Hello',
        type: 'text',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Template name is required');
    });

    it('should reject template without content', () => {
      const result = validateTemplate({
        name: 'Test',
        content: '',
        type: 'text',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Template content is required');
    });

    it('should reject template with invalid type', () => {
      const result = validateTemplate({
        name: 'Test',
        content: 'Hello',
        type: 'invalid' as any,
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('type'))).toBe(true);
    });

    it('should require mediaUrl for media templates', () => {
      const result = validateTemplate({
        name: 'Test',
        content: 'Check this',
        type: 'media',
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Media URL is required for media templates');
    });
  });

  describe('replaceTemplateVariables', () => {
    it('should replace variables in content', () => {
      const content = 'Hello {{name}}, welcome to {{company}}!';
      const variables = { name: 'John', company: 'Acme' };
      const result = replaceTemplateVariables(content, variables);
      expect(result).toBe('Hello John, welcome to Acme!');
    });

    it('should leave unreplaced variables as-is', () => {
      const content = 'Hello {{name}}, your age is {{age}}';
      const variables = { name: 'John' };
      const result = replaceTemplateVariables(content, variables);
      expect(result).toBe('Hello John, your age is {{age}}');
    });

    it('should handle empty variables object', () => {
      const content = 'Hello {{name}}';
      const result = replaceTemplateVariables(content, {});
      expect(result).toBe('Hello {{name}}');
    });
  });

  describe('generateTemplatePreview', () => {
    it('should generate preview with sample data', () => {
      const content = 'Hello {{name}}, welcome!';
      const preview = generateTemplatePreview(content);
      expect(preview.previewContent).toBe('Hello [name], welcome!');
      expect(preview.variables).toHaveLength(1);
      expect(preview.variables[0].name).toBe('name');
    });

    it('should use provided sample data', () => {
      const content = 'Hello {{name}}';
      const preview = generateTemplatePreview(content, { name: 'Alice' });
      expect(preview.previewContent).toBe('Hello Alice');
    });
  });

  describe('validateVariablesProvided', () => {
    it('should validate all variables provided', () => {
      const content = 'Hello {{name}}, your age is {{age}}';
      const variables = { name: 'John', age: '30' };
      const result = validateVariablesProvided(content, variables);
      expect(result.valid).toBe(true);
      expect(result.missingVariables).toHaveLength(0);
    });

    it('should identify missing variables', () => {
      const content = 'Hello {{name}}, your age is {{age}}';
      const variables = { name: 'John' };
      const result = validateVariablesProvided(content, variables);
      expect(result.valid).toBe(false);
      expect(result.missingVariables).toContain('age');
    });
  });

  describe('suggestCategories', () => {
    it('should suggest Welcome category', () => {
      const content = 'Bienvenido al sistema';
      const categories = suggestCategories(content);
      expect(categories).toContain('Welcome');
    });

    it('should suggest Thank You category', () => {
      const content = 'Gracias por tu compra';
      const categories = suggestCategories(content);
      expect(categories).toContain('Thank You');
    });

    it('should suggest Promotion category', () => {
      const content = 'Tenemos una oferta especial para ti';
      const categories = suggestCategories(content);
      expect(categories).toContain('Promotion');
    });

    it('should return General for unknown content', () => {
      const content = 'Random text without keywords';
      const categories = suggestCategories(content);
      expect(categories).toContain('General');
    });
  });

  describe('calculateTemplateStats', () => {
    it('should calculate template statistics', () => {
      const template = {
        id: 1,
        userId: 1,
        name: 'Test',
        content: 'Hello {{name}}, welcome to {{company}}!',
        variables: ['name', 'company'],
        type: 'text' as const,
        isActive: true,
        usageCount: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const stats = calculateTemplateStats(template);
      expect(stats.variableCount).toBe(2);
      expect(stats.characterCount).toBeGreaterThan(0);
      expect(stats.estimatedReadTime).toBeGreaterThan(0);
    });
  });

  describe('searchTemplates', () => {
    it('should search templates by name', () => {
      const templates = [
        { id: 1, name: 'Welcome', description: '', content: '', type: 'text' as const, variables: [], isActive: true, usageCount: 0, createdAt: new Date(), updatedAt: new Date(), userId: 1 },
        { id: 2, name: 'Thank You', description: '', content: '', type: 'text' as const, variables: [], isActive: true, usageCount: 0, createdAt: new Date(), updatedAt: new Date(), userId: 1 },
      ];

      const results = searchTemplates(templates, 'Welcome');
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('Welcome');
    });

    it('should search templates by content', () => {
      const templates = [
        { id: 1, name: 'Template 1', description: '', content: 'Hello world', type: 'text' as const, variables: [], isActive: true, usageCount: 0, createdAt: new Date(), updatedAt: new Date(), userId: 1 },
        { id: 2, name: 'Template 2', description: '', content: 'Goodbye world', type: 'text' as const, variables: [], isActive: true, usageCount: 0, createdAt: new Date(), updatedAt: new Date(), userId: 1 },
      ];

      const results = searchTemplates(templates, 'Hello');
      expect(results).toHaveLength(1);
    });
  });

  describe('createDefaultTemplate', () => {
    it('should create default text template', () => {
      const template = createDefaultTemplate('text');
      expect(template.type).toBe('text');
      expect(template.name).toBeDefined();
      expect(template.content).toBeDefined();
    });

    it('should create default media template', () => {
      const template = createDefaultTemplate('media');
      expect(template.type).toBe('media');
      expect(template.mediaType).toBeDefined();
    });

    it('should create default interactive template', () => {
      const template = createDefaultTemplate('interactive');
      expect(template.type).toBe('interactive');
      expect(template.content).toContain('Option');
    });
  });
});

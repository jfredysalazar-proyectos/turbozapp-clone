import { describe, it, expect } from 'vitest';
import {
  generateAPIKey,
  generateWebhookSecret,
  isValidAPIKey,
  isValidWebhookUrl,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  getDefaultPermissions,
  getAllAvailablePermissions,
  isAPIKeyExpired,
  createWebhookEvent,
  WEBHOOK_EVENTS,
  isValidWebhookEvent,
  generateRequestId,
  parseAuthorizationHeader,
  createWebhookPayload,
} from './apiService';

describe('apiService', () => {
  describe('generateAPIKey', () => {
    it('should generate valid API key', () => {
      const key = generateAPIKey();
      expect(isValidAPIKey(key)).toBe(true);
    });

    it('should generate unique API keys', () => {
      const key1 = generateAPIKey();
      const key2 = generateAPIKey();
      expect(key1).not.toBe(key2);
    });

    it('should have correct format', () => {
      const key = generateAPIKey();
      expect(key).toMatch(/^sk_[a-zA-Z0-9_-]{32}$/);
    });
  });

  describe('generateWebhookSecret', () => {
    it('should generate webhook secret', () => {
      const secret = generateWebhookSecret();
      expect(secret).toHaveLength(32);
    });

    it('should generate unique secrets', () => {
      const secret1 = generateWebhookSecret();
      const secret2 = generateWebhookSecret();
      expect(secret1).not.toBe(secret2);
    });
  });

  describe('isValidAPIKey', () => {
    it('should validate correct API key', () => {
      const key = generateAPIKey();
      expect(isValidAPIKey(key)).toBe(true);
    });

    it('should reject invalid format', () => {
      expect(isValidAPIKey('invalid_key')).toBe(false);
      expect(isValidAPIKey('sk_short')).toBe(false);
      expect(isValidAPIKey('')).toBe(false);
    });
  });

  describe('isValidWebhookUrl', () => {
    it('should validate HTTPS URLs', () => {
      expect(isValidWebhookUrl('https://example.com/webhook')).toBe(true);
    });

    it('should validate HTTP URLs', () => {
      expect(isValidWebhookUrl('http://localhost:3000/webhook')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(isValidWebhookUrl('not-a-url')).toBe(false);
      expect(isValidWebhookUrl('ftp://example.com')).toBe(false);
      expect(isValidWebhookUrl('')).toBe(false);
    });
  });

  describe('hasPermission', () => {
    it('should check single permission', () => {
      const permissions = ['messages:send', 'contacts:read'];
      expect(hasPermission(permissions, 'messages:send')).toBe(true);
      expect(hasPermission(permissions, 'campaigns:write')).toBe(false);
    });

    it('should allow all with wildcard', () => {
      const permissions = ['*'];
      expect(hasPermission(permissions, 'messages:send')).toBe(true);
      expect(hasPermission(permissions, 'any:permission')).toBe(true);
    });
  });

  describe('hasAllPermissions', () => {
    it('should check all permissions present', () => {
      const permissions = ['messages:send', 'contacts:read', 'campaigns:write'];
      expect(hasAllPermissions(permissions, ['messages:send', 'contacts:read'])).toBe(true);
    });

    it('should fail if any permission missing', () => {
      const permissions = ['messages:send', 'contacts:read'];
      expect(hasAllPermissions(permissions, ['messages:send', 'campaigns:write'])).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('should check at least one permission', () => {
      const permissions = ['messages:send', 'contacts:read'];
      expect(hasAnyPermission(permissions, ['messages:send', 'campaigns:write'])).toBe(true);
    });

    it('should fail if no permissions match', () => {
      const permissions = ['messages:send'];
      expect(hasAnyPermission(permissions, ['campaigns:write', 'templates:read'])).toBe(false);
    });
  });

  describe('getDefaultPermissions', () => {
    it('should return default permissions', () => {
      const permissions = getDefaultPermissions();
      expect(permissions.length).toBeGreaterThan(0);
      expect(permissions).toContain('messages:send');
      expect(permissions).toContain('contacts:read');
    });
  });

  describe('getAllAvailablePermissions', () => {
    it('should return all available permissions', () => {
      const permissions = getAllAvailablePermissions();
      expect(permissions.length).toBeGreaterThan(0);
      expect(permissions).toContain('*');
    });

    it('should include common permissions', () => {
      const permissions = getAllAvailablePermissions();
      expect(permissions).toContain('messages:send');
      expect(permissions).toContain('contacts:read');
      expect(permissions).toContain('campaigns:write');
    });
  });

  describe('isAPIKeyExpired', () => {
    it('should not be expired if no expiration date', () => {
      const apiKey = {
        id: 'key_1',
        userId: 1,
        key: generateAPIKey(),
        name: 'Test',
        permissions: [],
        isActive: true,
        createdAt: new Date(),
      };
      expect(isAPIKeyExpired(apiKey)).toBe(false);
    });

    it('should be expired if expiration date is in past', () => {
      const apiKey = {
        id: 'key_1',
        userId: 1,
        key: generateAPIKey(),
        name: 'Test',
        permissions: [],
        isActive: true,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() - 1000), // 1 segundo atrás
      };
      expect(isAPIKeyExpired(apiKey)).toBe(true);
    });

    it('should not be expired if expiration date is in future', () => {
      const apiKey = {
        id: 'key_1',
        userId: 1,
        key: generateAPIKey(),
        name: 'Test',
        permissions: [],
        isActive: true,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 86400000), // 1 día después
      };
      expect(isAPIKeyExpired(apiKey)).toBe(false);
    });
  });

  describe('createWebhookEvent', () => {
    it('should create webhook event', () => {
      const event = createWebhookEvent(1, WEBHOOK_EVENTS.MESSAGE_SENT, { messageId: '123' });
      expect(event.userId).toBe(1);
      expect(event.event).toBe(WEBHOOK_EVENTS.MESSAGE_SENT);
      expect(event.data.messageId).toBe('123');
      expect(event.status).toBe('pending');
    });
  });

  describe('isValidWebhookEvent', () => {
    it('should validate known events', () => {
      expect(isValidWebhookEvent(WEBHOOK_EVENTS.MESSAGE_SENT)).toBe(true);
      expect(isValidWebhookEvent(WEBHOOK_EVENTS.CAMPAIGN_STARTED)).toBe(true);
    });

    it('should reject unknown events', () => {
      expect(isValidWebhookEvent('unknown.event')).toBe(false);
      expect(isValidWebhookEvent('')).toBe(false);
    });
  });

  describe('generateRequestId', () => {
    it('should generate request ID', () => {
      const id = generateRequestId();
      expect(id).toMatch(/^req_[a-zA-Z0-9_-]{16}$/);
    });

    it('should generate unique IDs', () => {
      const id1 = generateRequestId();
      const id2 = generateRequestId();
      expect(id1).not.toBe(id2);
    });
  });

  describe('parseAuthorizationHeader', () => {
    it('should parse valid header', () => {
      const result = parseAuthorizationHeader('Bearer sk_test123');
      expect(result).not.toBeNull();
      expect(result?.type).toBe('Bearer');
      expect(result?.token).toBe('sk_test123');
    });

    it('should return null for invalid header', () => {
      expect(parseAuthorizationHeader('InvalidHeader')).toBeNull();
      expect(parseAuthorizationHeader('')).toBeNull();
      expect(parseAuthorizationHeader(undefined)).toBeNull();
    });
  });

  describe('createWebhookPayload', () => {
    it('should create valid JSON payload', () => {
      const event = createWebhookEvent(1, WEBHOOK_EVENTS.MESSAGE_SENT, { messageId: '123' });
      const payload = createWebhookPayload(event);
      const parsed = JSON.parse(payload);

      expect(parsed.event).toBe(WEBHOOK_EVENTS.MESSAGE_SENT);
      expect(parsed.data.messageId).toBe('123');
      expect(parsed.id).toBe(event.id);
    });
  });

  describe('WEBHOOK_EVENTS', () => {
    it('should have all expected events', () => {
      expect(WEBHOOK_EVENTS.MESSAGE_SENT).toBeDefined();
      expect(WEBHOOK_EVENTS.MESSAGE_RECEIVED).toBeDefined();
      expect(WEBHOOK_EVENTS.CAMPAIGN_STARTED).toBeDefined();
      expect(WEBHOOK_EVENTS.INSTANCE_CONNECTED).toBeDefined();
    });
  });
});

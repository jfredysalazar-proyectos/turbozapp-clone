import { nanoid } from 'nanoid';

/**
 * Tipos para el sistema de API REST
 */

export interface APIKey {
  id: string;
  userId: number;
  key: string;
  name: string;
  description?: string;
  permissions: string[];
  isActive: boolean;
  lastUsed?: Date;
  createdAt: Date;
  expiresAt?: Date;
}

export interface WebhookEvent {
  id: string;
  userId: number;
  event: string;
  data: Record<string, any>;
  timestamp: Date;
  retries: number;
  status: 'pending' | 'delivered' | 'failed';
}

export interface WebhookEndpoint {
  id: string;
  userId: number;
  url: string;
  events: string[];
  isActive: boolean;
  secret?: string;
  headers?: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
  requestId: string;
}

/**
 * Generar una nueva clave de API
 */
export function generateAPIKey(): string {
  return `sk_${nanoid(32)}`;
}

/**
 * Generar un secreto para webhooks
 */
export function generateWebhookSecret(): string {
  return nanoid(32);
}

/**
 * Validar formato de clave de API
 */
export function isValidAPIKey(key: string): boolean {
  return /^sk_[a-zA-Z0-9_-]{32}$/.test(key);
}

/**
 * Crear firma HMAC para webhook
 */
export function createWebhookSignature(payload: string, secret: string): string {
  const crypto = require('crypto');
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
}

/**
 * Validar firma de webhook
 */
export function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = createWebhookSignature(payload, secret);
  return signature === expectedSignature;
}

/**
 * Crear respuesta de API exitosa
 */
export function createSuccessResponse<T>(data: T, requestId: string): APIResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
    requestId,
  };
}

/**
 * Crear respuesta de API con error
 */
export function createErrorResponse(error: string, requestId: string): APIResponse {
  return {
    success: false,
    error,
    timestamp: new Date().toISOString(),
    requestId,
  };
}

/**
 * Validar permisos de API
 */
export function hasPermission(permissions: string[], requiredPermission: string): boolean {
  return permissions.includes(requiredPermission) || permissions.includes('*');
}

/**
 * Validar múltiples permisos
 */
export function hasAllPermissions(permissions: string[], requiredPermissions: string[]): boolean {
  return requiredPermissions.every(p => hasPermission(permissions, p));
}

/**
 * Validar al menos un permiso
 */
export function hasAnyPermission(permissions: string[], requiredPermissions: string[]): boolean {
  return requiredPermissions.some(p => hasPermission(permissions, p));
}

/**
 * Obtener permisos por defecto para nueva clave
 */
export function getDefaultPermissions(): string[] {
  return [
    'messages:send',
    'messages:read',
    'contacts:read',
    'contacts:write',
    'campaigns:read',
    'instances:read',
  ];
}

/**
 * Obtener todos los permisos disponibles
 */
export function getAllAvailablePermissions(): string[] {
  return [
    'messages:send',
    'messages:read',
    'messages:delete',
    'contacts:read',
    'contacts:write',
    'contacts:delete',
    'campaigns:read',
    'campaigns:write',
    'campaigns:delete',
    'instances:read',
    'instances:write',
    'instances:delete',
    'templates:read',
    'templates:write',
    'templates:delete',
    'webhooks:read',
    'webhooks:write',
    'webhooks:delete',
    'analytics:read',
    '*', // Permiso de administrador
  ];
}

/**
 * Validar que la clave de API no haya expirado
 */
export function isAPIKeyExpired(apiKey: APIKey): boolean {
  if (!apiKey.expiresAt) {
    return false;
  }
  return new Date() > apiKey.expiresAt;
}

/**
 * Crear evento de webhook
 */
export function createWebhookEvent(
  userId: number,
  event: string,
  data: Record<string, any>
): WebhookEvent {
  return {
    id: nanoid(),
    userId,
    event,
    data,
    timestamp: new Date(),
    retries: 0,
    status: 'pending',
  };
}

/**
 * Tipos de eventos de webhook disponibles
 */
export const WEBHOOK_EVENTS = {
  MESSAGE_SENT: 'message.sent',
  MESSAGE_RECEIVED: 'message.received',
  MESSAGE_FAILED: 'message.failed',
  CAMPAIGN_STARTED: 'campaign.started',
  CAMPAIGN_COMPLETED: 'campaign.completed',
  CAMPAIGN_FAILED: 'campaign.failed',
  INSTANCE_CONNECTED: 'instance.connected',
  INSTANCE_DISCONNECTED: 'instance.disconnected',
  CONTACT_ADDED: 'contact.added',
  CONTACT_UPDATED: 'contact.updated',
  CONTACT_DELETED: 'contact.deleted',
} as const;

/**
 * Validar evento de webhook
 */
export function isValidWebhookEvent(event: string): boolean {
  return Object.values(WEBHOOK_EVENTS).includes(event as any);
}

/**
 * Generar ID de solicitud único
 */
export function generateRequestId(): string {
  return `req_${nanoid(16)}`;
}

/**
 * Parsear header de autorización
 */
export function parseAuthorizationHeader(header?: string): { type: string; token: string } | null {
  if (!header) return null;

  const parts = header.split(' ');
  if (parts.length !== 2) return null;

  return {
    type: parts[0],
    token: parts[1],
  };
}

/**
 * Validar URL de webhook
 */
export function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Crear payload de webhook
 */
export function createWebhookPayload(event: WebhookEvent): string {
  return JSON.stringify({
    event: event.event,
    data: event.data,
    timestamp: event.timestamp.toISOString(),
    id: event.id,
  });
}

/**
 * Obtener información de rate limit
 */
export function getRateLimitInfo(requestsPerMinute: number = 100): {
  limit: number;
  window: number;
} {
  return {
    limit: requestsPerMinute,
    window: 60000, // 1 minuto en milisegundos
  };
}

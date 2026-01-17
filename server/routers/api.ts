import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  generateAPIKey,
  generateWebhookSecret,
  isValidWebhookUrl,
  getDefaultPermissions,
  getAllAvailablePermissions,
  isValidAPIKey,
  createSuccessResponse,
  createErrorResponse,
  generateRequestId,
  WEBHOOK_EVENTS,
  isValidWebhookEvent,
} from '../apiService';

export const apiRouter = router({
  // ===== API KEYS =====

  // Crear nueva clave de API
  createAPIKey: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      description: z.string().max(1000).optional(),
      permissions: z.array(z.string()).optional(),
      expiresIn: z.number().optional(), // días
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const key = generateAPIKey();
        const permissions = input.permissions || getDefaultPermissions();

        // TODO: Guardar en base de datos

        return {
          success: true,
          apiKey: {
            id: `key_${Math.random().toString(36).substr(2, 9)}`,
            key, // Solo mostrar una vez
            name: input.name,
            permissions,
            createdAt: new Date(),
          },
        };
      } catch (error) {
        console.error('Error creating API key:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create API key');
      }
    }),

  // Listar claves de API del usuario
  listAPIKeys: protectedProcedure.query(async ({ ctx }) => {
    try {
      // TODO: Obtener de base de datos
      return {
        success: true,
        apiKeys: [],
      };
    } catch (error) {
      console.error('Error listing API keys:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to list API keys');
    }
  }),

  // Revocar clave de API
  revokeAPIKey: protectedProcedure
    .input(z.object({
      keyId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Eliminar de base de datos

        return {
          success: true,
          message: 'API key revoked successfully',
        };
      } catch (error) {
        console.error('Error revoking API key:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to revoke API key');
      }
    }),

  // Obtener permisos disponibles
  getAvailablePermissions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const permissions = getAllAvailablePermissions();

      return {
        success: true,
        permissions,
      };
    } catch (error) {
      console.error('Error getting permissions:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get permissions');
    }
  }),

  // ===== WEBHOOKS =====

  // Crear webhook
  createWebhook: protectedProcedure
    .input(z.object({
      url: z.string().url(),
      events: z.array(z.string()).min(1),
      description: z.string().optional(),
      headers: z.record(z.string(), z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar URL
        if (!isValidWebhookUrl(input.url)) {
          throw new Error('Invalid webhook URL');
        }

        // Validar eventos
        const invalidEvents = input.events.filter(e => !isValidWebhookEvent(e));
        if (invalidEvents.length > 0) {
          throw new Error(`Invalid events: ${invalidEvents.join(', ')}`);
        }

        const secret = generateWebhookSecret();

        // TODO: Guardar en base de datos

        return {
          success: true,
          webhook: {
            id: `wh_${Math.random().toString(36).substr(2, 9)}`,
            url: input.url,
            events: input.events,
            secret, // Solo mostrar una vez
            isActive: true,
            createdAt: new Date(),
          },
        };
      } catch (error) {
        console.error('Error creating webhook:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create webhook');
      }
    }),

  // Listar webhooks
  listWebhooks: protectedProcedure.query(async ({ ctx }) => {
    try {
      // TODO: Obtener de base de datos
      return {
        success: true,
        webhooks: [],
      };
    } catch (error) {
      console.error('Error listing webhooks:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to list webhooks');
    }
  }),

  // Actualizar webhook
  updateWebhook: protectedProcedure
    .input(z.object({
      webhookId: z.string(),
      url: z.string().url().optional(),
      events: z.array(z.string()).optional(),
      isActive: z.boolean().optional(),
      headers: z.record(z.string(), z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        if (input.url && !isValidWebhookUrl(input.url)) {
          throw new Error('Invalid webhook URL');
        }

        if (input.events) {
          const invalidEvents = input.events.filter(e => !isValidWebhookEvent(e));
          if (invalidEvents.length > 0) {
            throw new Error(`Invalid events: ${invalidEvents.join(', ')}`);
          }
        }

        // TODO: Actualizar en base de datos

        return {
          success: true,
          message: 'Webhook updated successfully',
        };
      } catch (error) {
        console.error('Error updating webhook:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to update webhook');
      }
    }),

  // Eliminar webhook
  deleteWebhook: protectedProcedure
    .input(z.object({
      webhookId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Eliminar de base de datos

        return {
          success: true,
          message: 'Webhook deleted successfully',
        };
      } catch (error) {
        console.error('Error deleting webhook:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to delete webhook');
      }
    }),

  // Obtener eventos disponibles
  getAvailableEvents: protectedProcedure.query(async ({ ctx }) => {
    try {
      const events = Object.entries(WEBHOOK_EVENTS).map(([key, value]) => ({
        key,
        value,
        description: getEventDescription(value),
      }));

      return {
        success: true,
        events,
      };
    } catch (error) {
      console.error('Error getting events:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get events');
    }
  }),

  // Probar webhook
  testWebhook: protectedProcedure
    .input(z.object({
      webhookId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Enviar evento de prueba al webhook

        return {
          success: true,
          message: 'Test webhook sent successfully',
          eventId: `evt_${Math.random().toString(36).substr(2, 9)}`,
        };
      } catch (error) {
        console.error('Error testing webhook:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to test webhook');
      }
    }),

  // ===== DOCUMENTACIÓN =====

  // Obtener documentación de API
  getAPIDocumentation: protectedProcedure.query(async ({ ctx }) => {
    try {
      return {
        success: true,
        documentation: {
          version: '1.0.0',
          baseUrl: 'https://api.turbozapp.com/v1',
          authentication: 'Bearer token in Authorization header',
          endpoints: {
            messages: {
              send: 'POST /messages/send',
              list: 'GET /messages',
              get: 'GET /messages/:id',
            },
            contacts: {
              list: 'GET /contacts',
              create: 'POST /contacts',
              update: 'PUT /contacts/:id',
              delete: 'DELETE /contacts/:id',
            },
            campaigns: {
              list: 'GET /campaigns',
              create: 'POST /campaigns',
              start: 'POST /campaigns/:id/start',
              stop: 'POST /campaigns/:id/stop',
            },
            instances: {
              list: 'GET /instances',
              get: 'GET /instances/:id',
              disconnect: 'POST /instances/:id/disconnect',
            },
          },
        },
      };
    } catch (error) {
      console.error('Error getting API documentation:', error);
      throw new Error(
        error instanceof Error ? error.message : 'Failed to get API documentation'
      );
    }
  }),

  // Obtener límites de rate
  getRateLimits: protectedProcedure.query(async ({ ctx }) => {
    try {
      return {
        success: true,
        rateLimits: {
          requestsPerMinute: 100,
          messagesPerHour: 1000,
          contactsPerDay: 10000,
        },
      };
    } catch (error) {
      console.error('Error getting rate limits:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get rate limits');
    }
  }),
});

/**
 * Obtener descripción de evento
 */
function getEventDescription(event: string): string {
  const descriptions: Record<string, string> = {
    'message.sent': 'Se envió un mensaje exitosamente',
    'message.received': 'Se recibió un mensaje',
    'message.failed': 'Falló el envío de un mensaje',
    'campaign.started': 'Se inició una campaña',
    'campaign.completed': 'Se completó una campaña',
    'campaign.failed': 'Falló una campaña',
    'instance.connected': 'Se conectó una instancia de WhatsApp',
    'instance.disconnected': 'Se desconectó una instancia de WhatsApp',
    'contact.added': 'Se agregó un contacto',
    'contact.updated': 'Se actualizó un contacto',
    'contact.deleted': 'Se eliminó un contacto',
  };

  return descriptions[event] || 'Evento desconocido';
}

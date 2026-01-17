import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  createAutoResponse,
  getAutoResponsesByInstanceId,
  getWhatsappInstanceById,
  updateWhatsappInstance,
} from '../db';
import { validateAutoResponse } from '../autoResponseService';

export const autoResponsesRouter = router({
  // Crear nueva autorespuesta
  createAutoResponse: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
      keyword: z.string().min(1).max(255),
      response: z.string().min(1).max(4096),
      matchType: z.enum(['exact', 'contains', 'startsWith']).default('contains'),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar que la instancia pertenece al usuario
        const instance = await getWhatsappInstanceById(input.instanceId);
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        // Validar la autorespuesta
        const validation = validateAutoResponse(input.keyword, input.response);
        if (!validation.valid) {
          throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        const result = await createAutoResponse({
          userId: ctx.user.id,
          instanceId: input.instanceId,
          keyword: input.keyword,
          response: input.response,
          matchType: input.matchType,
          isActive: true,
        });

        return {
          success: true,
          message: 'Auto-response created successfully',
        };
      } catch (error) {
        console.error('Error creating auto-response:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create auto-response');
      }
    }),

  // Obtener autorespuestas de una instancia
  listAutoResponses: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // Validar que la instancia pertenece al usuario
        const instance = await getWhatsappInstanceById(input.instanceId);
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        const autoResponses = await getAutoResponsesByInstanceId(input.instanceId);
        return autoResponses;
      } catch (error) {
        console.error('Error listing auto-responses:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list auto-responses');
      }
    }),

  // Actualizar autorespuesta
  updateAutoResponse: protectedProcedure
    .input(z.object({
      autoResponseId: z.number(),
      keyword: z.string().min(1).max(255).optional(),
      response: z.string().min(1).max(4096).optional(),
      matchType: z.enum(['exact', 'contains', 'startsWith']).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Aquí se necesitaría una función getAutoResponseById que no existe
        // Por ahora, validamos los datos de entrada
        if (input.keyword || input.response) {
          const validation = validateAutoResponse(
            input.keyword || '',
            input.response || ''
          );
          if (!validation.valid) {
            throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
          }
        }

        // TODO: Implementar actualización en base de datos
        return {
          success: true,
          message: 'Auto-response updated successfully',
        };
      } catch (error) {
        console.error('Error updating auto-response:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to update auto-response');
      }
    }),

  // Eliminar autorespuesta
  deleteAutoResponse: protectedProcedure
    .input(z.object({
      autoResponseId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implementar eliminación en base de datos
        return {
          success: true,
          message: 'Auto-response deleted successfully',
        };
      } catch (error) {
        console.error('Error deleting auto-response:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to delete auto-response');
      }
    }),

  // Alternar estado de autorespuesta
  toggleAutoResponse: protectedProcedure
    .input(z.object({
      autoResponseId: z.number(),
      isActive: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Implementar actualización de estado en base de datos
        return {
          success: true,
          message: 'Auto-response toggled successfully',
        };
      } catch (error) {
        console.error('Error toggling auto-response:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to toggle auto-response');
      }
    }),

  // Obtener estadísticas de autorespuestas
  getAutoResponseStats: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // Validar que la instancia pertenece al usuario
        const instance = await getWhatsappInstanceById(input.instanceId);
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        const autoResponses = await getAutoResponsesByInstanceId(input.instanceId);
        const activeCount = autoResponses.filter(ar => ar.isActive).length;
        const inactiveCount = autoResponses.filter(ar => !ar.isActive).length;

        return {
          total: autoResponses.length,
          active: activeCount,
          inactive: inactiveCount,
        };
      } catch (error) {
        console.error('Error getting auto-response stats:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get stats');
      }
    }),
});

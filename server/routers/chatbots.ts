import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getWhatsappInstanceById } from '../db';
import { validateChatbotFlow, createDefaultNode } from '../chatbotService';

// Schema para nodos
const nodeSchema = z.object({
  id: z.string(),
  type: z.enum(['start', 'message', 'condition', 'action', 'end']),
  label: z.string(),
  data: z.record(z.string(), z.unknown()),
  position: z.object({ x: z.number(), y: z.number() }),
  connections: z.array(z.string()),
});

// Schema para edges
const edgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  condition: z.object({
    operator: z.enum(['equals', 'contains', 'startsWith', 'endsWith', 'greaterThan', 'lessThan']),
    value: z.string(),
  }).optional(),
});

export const chatbotsRouter = router({
  // Crear nuevo chatbot
  createChatbot: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
      name: z.string().min(1).max(255),
      description: z.string().max(1000).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar que la instancia pertenece al usuario
        const instance = await getWhatsappInstanceById(input.instanceId);
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        // Crear flujo con nodos por defecto
        const startNode = createDefaultNode('start', 'start-1', 'Start');
        const messageNode = createDefaultNode('message', 'message-1', 'Message');
        const endNode = createDefaultNode('end', 'end-1', 'End');

        const flow = {
          nodes: [startNode, messageNode, endNode],
          edges: [
            {
              id: 'edge-1',
              source: 'start-1',
              target: 'message-1',
            },
            {
              id: 'edge-2',
              source: 'message-1',
              target: 'end-1',
            },
          ],
        };

        // Validar el flujo
        const validation = validateChatbotFlow({
          name: input.name,
          nodes: flow.nodes,
          edges: flow.edges,
        });

        if (!validation.valid) {
          throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        // TODO: Guardar en base de datos
        return {
          success: true,
          message: 'Chatbot created successfully',
          flowData: flow,
        };
      } catch (error) {
        console.error('Error creating chatbot:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create chatbot');
      }
    }),

  // Obtener chatbots de una instancia
  listChatbots: protectedProcedure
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

        // TODO: Obtener de base de datos
        return [];
      } catch (error) {
        console.error('Error listing chatbots:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list chatbots');
      }
    }),

  // Actualizar flujo de chatbot
  updateChatbotFlow: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
      nodes: z.array(nodeSchema),
      edges: z.array(edgeSchema),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar el flujo
        const validation = validateChatbotFlow({
          name: 'Chatbot',
          nodes: input.nodes,
          edges: input.edges,
        });

        if (!validation.valid) {
          throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        // TODO: Guardar cambios en base de datos
        return {
          success: true,
          message: 'Chatbot flow updated successfully',
        };
      } catch (error) {
        console.error('Error updating chatbot flow:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to update chatbot flow');
      }
    }),

  // Obtener detalles de un chatbot
  getChatbot: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Obtener de base de datos y validar propiedad
        return {
          id: input.chatbotId,
          name: 'Sample Chatbot',
          nodes: [],
          edges: [],
        };
      } catch (error) {
        console.error('Error getting chatbot:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get chatbot');
      }
    }),

  // Eliminar chatbot
  deleteChatbot: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Eliminar de base de datos
        return {
          success: true,
          message: 'Chatbot deleted successfully',
        };
      } catch (error) {
        console.error('Error deleting chatbot:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to delete chatbot');
      }
    }),

  // Activar/desactivar chatbot
  toggleChatbot: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
      isActive: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Actualizar estado en base de datos
        return {
          success: true,
          message: `Chatbot ${input.isActive ? 'activated' : 'deactivated'} successfully`,
        };
      } catch (error) {
        console.error('Error toggling chatbot:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to toggle chatbot');
      }
    }),

  // Procesar mensaje de usuario en chatbot
  processMessage: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
      sessionId: z.string(),
      userMessage: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Procesar mensaje usando chatbotService
        return {
          success: true,
          botResponse: 'This is a test response',
          nextNodeId: 'message-1',
        };
      } catch (error) {
        console.error('Error processing message:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to process message');
      }
    }),

  // Obtener estadísticas del chatbot
  getChatbotStats: protectedProcedure
    .input(z.object({
      chatbotId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Obtener estadísticas de base de datos
        return {
          totalConversations: 0,
          activeConversations: 0,
          averageResponseTime: 0,
          successRate: 0,
        };
      } catch (error) {
        console.error('Error getting chatbot stats:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get stats');
      }
    }),
});

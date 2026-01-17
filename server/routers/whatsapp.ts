import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  createWhatsappInstance,
  getWhatsappInstancesByUserId,
  getWhatsappInstanceById,
  updateWhatsappInstance,
} from '../db';
import {
  createWhatsAppInstance,
  getInstanceStatus,
  disconnectInstance,
  sendMessage,
} from '../whatsappService';
import { nanoid } from 'nanoid';

export const whatsappRouter = router({
  // Crear nueva instancia
  createInstance: protectedProcedure
    .input(z.object({
      instanceName: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const instanceId = nanoid();
        
        // Crear la instancia en la base de datos
        await createWhatsappInstance({
          userId: ctx.user.id,
          instanceName: input.instanceName,
          instanceId: instanceId,
          status: 'qr_ready',
        });

        // Inicializar la instancia de WhatsApp (genera el QR)
        const whatsappResult = await createWhatsAppInstance(ctx.user.id, input.instanceName);

        // Obtener la instancia creada
        const instances = await getWhatsappInstancesByUserId(ctx.user.id);
        const newInstance = instances.find(i => i.instanceId === instanceId);

        if (newInstance && whatsappResult.success && whatsappResult.instance?.qrCode) {
          // Actualizar la instancia con el QR generado
          await updateWhatsappInstance(newInstance.id, {
            qrCode: whatsappResult.instance.qrCode,
            status: 'qr_ready',
          });
        }

        // Obtener la instancia actualizada
        const updatedInstances = await getWhatsappInstancesByUserId(ctx.user.id);
        const updatedInstance = updatedInstances.find(i => i.instanceId === instanceId);

        return {
          success: true,
          instance: updatedInstance,
        };
      } catch (error) {
        console.error('Error creating instance:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create instance');
      }
    }),

  // Obtener todas las instancias del usuario
  listInstances: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const instances = await getWhatsappInstancesByUserId(ctx.user.id);
        return instances;
      } catch (error) {
        console.error('Error listing instances:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list instances');
      }
    }),

  // Obtener estado de una instancia
  getInstanceStatus: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const instance = await getWhatsappInstanceById(input.instanceId);
        
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        const status = await getInstanceStatus(instance.instanceId);
        return status;
      } catch (error) {
        console.error('Error getting instance status:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get instance status');
      }
    }),

  // Desconectar una instancia
  disconnectInstance: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const instance = await getWhatsappInstanceById(input.instanceId);
        
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        const result = await disconnectInstance(instance.instanceId);
        return result;
      } catch (error) {
        console.error('Error disconnecting instance:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to disconnect instance');
      }
    }),

  // Enviar mensaje
  sendMessage: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
      phoneNumber: z.string(),
      message: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const instance = await getWhatsappInstanceById(input.instanceId);
        
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        const result = await sendMessage(instance.instanceId, input.phoneNumber, input.message);
        return result;
      } catch (error) {
        console.error('Error sending message:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to send message');
      }
    }),

  // Renombrar instancia
  renameInstance: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
      newName: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const instance = await getWhatsappInstanceById(input.instanceId);
        
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        await updateWhatsappInstance(input.instanceId, {
          instanceName: input.newName,
        });

        return { success: true };
      } catch (error) {
        console.error('Error renaming instance:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to rename instance');
      }
    }),
});

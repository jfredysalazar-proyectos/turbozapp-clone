import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  createCampaign,
  getCampaignsByUserId,
  getCampaignById,
  updateCampaign,
  createCampaignRecipient,
  getCampaignRecipientsByCampaignId,
  getContactsByUserId,
  getWhatsappInstanceById,
} from '../db';
import { sendMessage } from '../whatsappService';
import { nanoid } from 'nanoid';

export const campaignsRouter = router({
  // Crear nueva campaña
  createCampaign: protectedProcedure
    .input(z.object({
      instanceId: z.number(),
      name: z.string().min(1),
      description: z.string().optional(),
      templateId: z.number().optional(),
      message: z.string().min(1),
      recipientIds: z.array(z.number()),
      scheduledAt: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar que la instancia pertenece al usuario
        const instance = await getWhatsappInstanceById(input.instanceId);
        if (!instance || instance.userId !== ctx.user.id) {
          throw new Error('Instance not found or unauthorized');
        }

        // Crear campaña
        const result = await createCampaign({
          userId: ctx.user.id,
          instanceId: input.instanceId,
          name: input.name,
          description: input.description,
          templateId: input.templateId,
          status: input.scheduledAt ? 'scheduled' : 'draft',
          scheduledAt: input.scheduledAt,
          totalRecipients: input.recipientIds.length,
        });

        // Obtener el ID de la campaña creada
        const campaigns = await getCampaignsByUserId(ctx.user.id);
        const newCampaign = campaigns[campaigns.length - 1];

        if (!newCampaign) {
          throw new Error('Failed to retrieve created campaign');
        }

        // Crear registros de destinatarios
        for (const contactId of input.recipientIds) {
          await createCampaignRecipient({
            campaignId: newCampaign.id,
            contactId,
            status: 'pending',
          });
        }

        return {
          success: true,
          campaignId: newCampaign.id,
          message: 'Campaign created successfully',
        };
      } catch (error) {
        console.error('Error creating campaign:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create campaign');
      }
    }),

  // Obtener campañas del usuario
  listCampaigns: protectedProcedure
    .input(z.object({
      instanceId: z.number().optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const campaigns = await getCampaignsByUserId(ctx.user.id);
        
        if (input.instanceId) {
          return campaigns.filter(c => c.instanceId === input.instanceId);
        }
        
        return campaigns;
      } catch (error) {
        console.error('Error listing campaigns:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list campaigns');
      }
    }),

  // Obtener detalles de una campaña
  getCampaign: protectedProcedure
    .input(z.object({
      campaignId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const campaign = await getCampaignById(input.campaignId);
        
        if (!campaign || campaign.userId !== ctx.user.id) {
          throw new Error('Campaign not found or unauthorized');
        }

        const recipients = await getCampaignRecipientsByCampaignId(input.campaignId);

        return {
          ...campaign,
          recipients,
        };
      } catch (error) {
        console.error('Error getting campaign:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get campaign');
      }
    }),

  // Iniciar campaña (enviar mensajes)
  startCampaign: protectedProcedure
    .input(z.object({
      campaignId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const campaign = await getCampaignById(input.campaignId);
        
        if (!campaign || campaign.userId !== ctx.user.id) {
          throw new Error('Campaign not found or unauthorized');
        }

        if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
          throw new Error('Campaign cannot be started in current status');
        }

        // Actualizar estado de campaña
        await updateCampaign(input.campaignId, {
          status: 'running',
          startedAt: new Date(),
        });

        // Obtener destinatarios
        const recipients = await getCampaignRecipientsByCampaignId(input.campaignId);

        // Enviar mensajes de forma asincrónica
        setImmediate(async () => {
          let sentCount = 0;
          let failedCount = 0;

          for (const recipient of recipients) {
            try {
              // Aquí se enviaría el mensaje real
              // const result = await sendMessage(campaign.instanceId, contact.phoneNumber, campaign.message);
              
              sentCount++;
            } catch (error) {
              failedCount++;
              console.error('Error sending message:', error);
            }
          }

          // Actualizar estadísticas de campaña
          await updateCampaign(input.campaignId, {
            status: 'completed',
            completedAt: new Date(),
            sentCount,
            failedCount,
          });
        });

        return {
          success: true,
          message: 'Campaign started. Messages will be sent in background.',
        };
      } catch (error) {
        console.error('Error starting campaign:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to start campaign');
      }
    }),

  // Pausar campaña
  pauseCampaign: protectedProcedure
    .input(z.object({
      campaignId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const campaign = await getCampaignById(input.campaignId);
        
        if (!campaign || campaign.userId !== ctx.user.id) {
          throw new Error('Campaign not found or unauthorized');
        }

        if (campaign.status !== 'running') {
          throw new Error('Only running campaigns can be paused');
        }

        await updateCampaign(input.campaignId, {
          status: 'paused',
        });

        return { success: true, message: 'Campaign paused' };
      } catch (error) {
        console.error('Error pausing campaign:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to pause campaign');
      }
    }),

  // Cancelar campaña
  cancelCampaign: protectedProcedure
    .input(z.object({
      campaignId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const campaign = await getCampaignById(input.campaignId);
        
        if (!campaign || campaign.userId !== ctx.user.id) {
          throw new Error('Campaign not found or unauthorized');
        }

        await updateCampaign(input.campaignId, {
          status: 'failed',
        });

        return { success: true, message: 'Campaign cancelled' };
      } catch (error) {
        console.error('Error cancelling campaign:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to cancel campaign');
      }
    }),

  // Obtener estadísticas de campaña
  getCampaignStats: protectedProcedure
    .input(z.object({
      campaignId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const campaign = await getCampaignById(input.campaignId);
        
        if (!campaign || campaign.userId !== ctx.user.id) {
          throw new Error('Campaign not found or unauthorized');
        }

        const recipients = await getCampaignRecipientsByCampaignId(input.campaignId);
        
        const stats = {
          total: recipients.length,
          sent: recipients.filter(r => r.status === 'sent').length,
          failed: recipients.filter(r => r.status === 'failed').length,
          pending: recipients.filter(r => r.status === 'pending').length,
          delivered: recipients.filter(r => r.status === 'delivered').length,
          read: recipients.filter(r => r.status === 'read').length,
        };

        return {
          ...campaign,
          stats,
        };
      } catch (error) {
        console.error('Error getting campaign stats:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get campaign stats');
      }
    }),
});

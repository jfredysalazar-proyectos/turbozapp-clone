import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  extractVariables,
  validateTemplate,
  generateTemplatePreview,
  validateVariablesProvided,
  suggestCategories,
  calculateTemplateStats,
  searchTemplates,
  createDefaultTemplate,
} from '../templateService';

export const templatesRouter = router({
  // Crear nueva plantilla
  createTemplate: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      content: z.string().min(1).max(4096),
      type: z.enum(['text', 'media', 'interactive']),
      description: z.string().max(1000).optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      mediaUrl: z.string().optional(),
      mediaType: z.enum(['image', 'video', 'document', 'audio']).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar plantilla
        const validation = validateTemplate({
          name: input.name,
          content: input.content,
          type: input.type,
          description: input.description,
          mediaUrl: input.mediaUrl,
          mediaType: input.mediaType,
        });

        if (!validation.valid) {
          throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
        }

        // Extraer variables
        const variables = extractVariables(input.content);

        // Sugerir categoría si no se proporciona
        const category = input.category || suggestCategories(input.content)[0];

        // TODO: Guardar en base de datos
        return {
          success: true,
          message: 'Template created successfully',
          template: {
            id: Math.floor(Math.random() * 10000),
            name: input.name,
            content: input.content,
            type: input.type,
            variables,
            category,
            tags: input.tags || [],
          },
        };
      } catch (error) {
        console.error('Error creating template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create template');
      }
    }),

  // Obtener plantillas del usuario
  listTemplates: protectedProcedure
    .input(z.object({
      category: z.string().optional(),
      search: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Obtener de base de datos
        const templates: any[] = [];

        // Filtrar por categoría si se proporciona
        let filtered = templates;
        if (input.category) {
          filtered = filtered.filter(t => t.category === input.category);
        }

        // Buscar si se proporciona término
        if (input.search) {
          filtered = searchTemplates(filtered, input.search);
        }

        return {
          success: true,
          templates: filtered,
          total: filtered.length,
        };
      } catch (error) {
        console.error('Error listing templates:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list templates');
      }
    }),

  // Obtener plantilla por ID
  getTemplate: protectedProcedure
    .input(z.object({
      templateId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Obtener de base de datos
        return {
          success: true,
          template: {
            id: input.templateId,
            name: 'Sample Template',
            content: 'Hello {{name}}, welcome!',
            type: 'text',
            variables: ['name'],
          },
        };
      } catch (error) {
        console.error('Error getting template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get template');
      }
    }),

  // Actualizar plantilla
  updateTemplate: protectedProcedure
    .input(z.object({
      templateId: z.number(),
      name: z.string().min(1).max(255).optional(),
      content: z.string().min(1).max(4096).optional(),
      description: z.string().max(1000).optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Actualizar en base de datos
        return {
          success: true,
          message: 'Template updated successfully',
        };
      } catch (error) {
        console.error('Error updating template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to update template');
      }
    }),

  // Eliminar plantilla
  deleteTemplate: protectedProcedure
    .input(z.object({
      templateId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // TODO: Eliminar de base de datos
        return {
          success: true,
          message: 'Template deleted successfully',
        };
      } catch (error) {
        console.error('Error deleting template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to delete template');
      }
    }),

  // Generar vista previa de plantilla
  previewTemplate: protectedProcedure
    .input(z.object({
      content: z.string(),
      variables: z.record(z.string(), z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const preview = generateTemplatePreview(
          input.content,
          input.variables as Record<string, string> | undefined
        );

        return {
          success: true,
          preview,
        };
      } catch (error) {
        console.error('Error previewing template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to preview template');
      }
    }),

  // Validar variables de plantilla
  validateVariables: protectedProcedure
    .input(z.object({
      content: z.string(),
      variables: z.record(z.string(), z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const validation = validateVariablesProvided(
          input.content,
          input.variables as Record<string, string>
        );

        return {
          success: validation.valid,
          missingVariables: validation.missingVariables,
          message: validation.valid
            ? 'All variables provided'
            : `Missing variables: ${validation.missingVariables.join(', ')}`,
        };
      } catch (error) {
        console.error('Error validating variables:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to validate variables');
      }
    }),

  // Obtener estadísticas de plantilla
  getTemplateStats: protectedProcedure
    .input(z.object({
      templateId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        // TODO: Obtener plantilla de base de datos
        const template = {
          id: input.templateId,
          userId: ctx.user.id,
          name: 'Sample',
          content: 'Hello {{name}}, welcome to {{company}}!',
          variables: ['name', 'company'],
          type: 'text' as const,
          isActive: true,
          usageCount: 42,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const stats = calculateTemplateStats(template);

        return {
          success: true,
          stats: {
            ...stats,
            usageCount: template.usageCount,
          },
        };
      } catch (error) {
        console.error('Error getting template stats:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get template stats');
      }
    }),

  // Obtener plantilla por defecto
  getDefaultTemplate: protectedProcedure
    .input(z.object({
      type: z.enum(['text', 'media', 'interactive']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const template = createDefaultTemplate(input.type || 'text');

        return {
          success: true,
          template,
        };
      } catch (error) {
        console.error('Error getting default template:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get default template');
      }
    }),

  // Sugerir categorías
  suggestCategoriesForContent: protectedProcedure
    .input(z.object({
      content: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const categories = suggestCategories(input.content || '');

        return {
          success: true,
          categories,
        };
      } catch (error) {
        console.error('Error suggesting categories:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to suggest categories');
      }
    }),

  // Extraer variables de contenido
  extractVariablesFromContent: protectedProcedure
    .input(z.object({
      content: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const variables = extractVariables(input.content || '');

        return {
          success: true,
          variables,
          count: variables.length,
        };
      } catch (error) {
        console.error('Error extracting variables:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to extract variables');
      }
    }),
});

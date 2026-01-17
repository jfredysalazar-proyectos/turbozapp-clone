import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  createContact,
  getContactsByUserId,
  getContactById,
  createContactGroup,
  getContactGroupsByUserId,
} from '../db';

// Helper para parsear JSON de forma segura
function safeJsonParse<T>(value: unknown, defaultValue: T): T {
  if (!value) return defaultValue;
  try {
    return JSON.parse(value as string) as T;
  } catch {
    return defaultValue;
  }
}

export const contactsRouter = router({
  // Crear nuevo contacto
  createContact: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      phoneNumber: z.string().min(1),
      email: z.string().email().optional(),
      tags: z.array(z.string()).optional(),
      customFields: z.record(z.string(), z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createContact({
          userId: ctx.user.id,
          name: input.name,
          phoneNumber: input.phoneNumber,
          email: input.email,
          tags: input.tags ? (JSON.stringify(input.tags) as unknown as string[] | null) : null,
          customFields: input.customFields ? (JSON.stringify(input.customFields) as unknown as Record<string, string> | null) : null,
        });

        return {
          success: true,
          message: 'Contact created successfully',
        };
      } catch (error) {
        console.error('Error creating contact:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create contact');
      }
    }),

  // Obtener todos los contactos del usuario
  listContacts: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const contacts = await getContactsByUserId(ctx.user.id);
        return contacts.map(c => ({
          ...c,
          tags: safeJsonParse(c.tags, []),
          customFields: safeJsonParse(c.customFields, {}),
        }));
      } catch (error) {
        console.error('Error listing contacts:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list contacts');
      }
    }),

  // Obtener contacto por ID
  getContact: protectedProcedure
    .input(z.object({
      contactId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const contact = await getContactById(input.contactId);
        
        if (!contact || contact.userId !== ctx.user.id) {
          throw new Error('Contact not found or unauthorized');
        }

        return {
          ...contact,
          tags: safeJsonParse(contact.tags, []),
          customFields: safeJsonParse(contact.customFields, {}),
        };
      } catch (error) {
        console.error('Error getting contact:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get contact');
      }
    }),

  // Importar contactos desde CSV
  importContactsFromCSV: protectedProcedure
    .input(z.object({
      csvData: z.string(),
      delimiter: z.string().default(','),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const lines = input.csvData.trim().split('\n');
        if (lines.length < 2) {
          throw new Error('CSV must contain at least a header and one data row');
        }

        const headers = lines[0].split(input.delimiter).map(h => h.trim().toLowerCase());
        const nameIndex = headers.indexOf('nombre') >= 0 ? headers.indexOf('nombre') : headers.indexOf('name');
        const phoneIndex = headers.indexOf('teléfono') >= 0 ? headers.indexOf('teléfono') : headers.indexOf('phone');
        const emailIndex = headers.indexOf('email');

        if (nameIndex === -1 || phoneIndex === -1) {
          throw new Error('CSV must contain "nombre" (or "name") and "teléfono" (or "phone") columns');
        }

        let importedCount = 0;
        const errors: string[] = [];

        for (let i = 1; i < lines.length; i++) {
          try {
            const values = lines[i].split(input.delimiter).map(v => v.trim());
            
            if (values.length < 2) continue;

            const name = values[nameIndex];
            const phoneNumber = values[phoneIndex];
            const email = emailIndex >= 0 ? values[emailIndex] : undefined;

            if (!name || !phoneNumber) continue;

            await createContact({
              userId: ctx.user.id,
              name,
              phoneNumber,
              email: email || undefined,
              tags: null,
              customFields: null,
            });

            importedCount++;
          } catch (error) {
            errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }

        return {
          success: true,
          importedCount,
          errors: errors.length > 0 ? errors : undefined,
          message: `${importedCount} contacts imported successfully`,
        };
      } catch (error) {
        console.error('Error importing contacts:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to import contacts');
      }
    }),

  // Crear grupo de contactos
  createContactGroup: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      contactIds: z.array(z.number()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createContactGroup({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          contactCount: input.contactIds?.length || 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return {
          success: true,
          message: 'Contact group created successfully',
        };
      } catch (error) {
        console.error('Error creating contact group:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to create contact group');
      }
    }),

  // Obtener grupos de contactos
  listContactGroups: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const groups = await getContactGroupsByUserId(ctx.user.id);
        return groups;
      } catch (error) {
        console.error('Error listing contact groups:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to list contact groups');
      }
    }),

  // Buscar contactos por etiqueta
  searchByTag: protectedProcedure
    .input(z.object({
      tag: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const contacts = await getContactsByUserId(ctx.user.id);
        
        return contacts.filter(c => {
          const tags = safeJsonParse<string[]>(c.tags, []);
          return tags.includes(input.tag);
        });
      } catch (error) {
        console.error('Error searching contacts:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to search contacts');
      }
    }),
});

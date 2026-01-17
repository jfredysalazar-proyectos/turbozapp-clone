import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import {
  uploadFile,
  getFileDownloadUrl,
  generateContactsCSVTemplate,
  parseContactsCSV,
  validatePhoneNumber,
  normalizePhoneNumber,
} from '../fileService';

export const filesRouter = router({
  // Obtener plantilla CSV de contactos
  getContactsCSVTemplate: protectedProcedure.query(async () => {
    try {
      const template = generateContactsCSVTemplate();
      return {
        success: true,
        template,
      };
    } catch (error) {
      console.error('Error getting CSV template:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get CSV template');
    }
  }),

  // Procesar CSV de contactos
  processContactsCSV: protectedProcedure
    .input(z.object({
      csvContent: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const contacts = parseContactsCSV(input.csvContent);

        if (contacts.length === 0) {
          throw new Error('No valid contacts found in CSV');
        }

        // Validar y normalizar números de teléfono
        const validatedContacts = contacts
          .filter(c => validatePhoneNumber(c.phoneNumber))
          .map(c => ({
            ...c,
            phoneNumber: normalizePhoneNumber(c.phoneNumber),
          }));

        if (validatedContacts.length === 0) {
          throw new Error('No valid phone numbers found in CSV');
        }

        return {
          success: true,
          totalContacts: contacts.length,
          validContacts: validatedContacts.length,
          invalidContacts: contacts.length - validatedContacts.length,
          contacts: validatedContacts,
        };
      } catch (error) {
        console.error('Error processing CSV:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to process CSV');
      }
    }),

  // Subir archivo
  uploadFile: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      fileBuffer: z.instanceof(Buffer),
      mimeType: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const fileMetadata = await uploadFile(
          ctx.user.id,
          input.fileName,
          input.fileBuffer,
          input.mimeType
        );

        return {
          success: true,
          file: fileMetadata,
        };
      } catch (error) {
        console.error('Error uploading file:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to upload file');
      }
    }),

  // Obtener URL de descarga
  getDownloadUrl: protectedProcedure
    .input(z.object({
      s3Key: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      try {
        const url = await getFileDownloadUrl(input.s3Key);
        return {
          success: true,
          url,
        };
      } catch (error) {
        console.error('Error getting download URL:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to get download URL');
      }
    }),

  // Validar números de teléfono
  validatePhoneNumbers: protectedProcedure
    .input(z.object({
      phoneNumbers: z.array(z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const results = input.phoneNumbers.map(phone => ({
          original: phone,
          isValid: validatePhoneNumber(phone),
          normalized: validatePhoneNumber(phone) ? normalizePhoneNumber(phone) : null,
        }));

        const validCount = results.filter(r => r.isValid).length;

        return {
          success: true,
          total: input.phoneNumbers.length,
          valid: validCount,
          invalid: input.phoneNumbers.length - validCount,
          results,
        };
      } catch (error) {
        console.error('Error validating phone numbers:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to validate phone numbers');
      }
    }),
});

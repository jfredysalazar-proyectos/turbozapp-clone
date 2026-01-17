import { getAutoResponsesByInstanceId, createMessage } from './db';
import { sendMessage } from './whatsappService';

export type MatchType = 'exact' | 'contains' | 'startsWith';

interface AutoResponseMatch {
  id: number;
  response: string;
  matchType: MatchType;
}

/**
 * Buscar una autorespuesta que coincida con el mensaje
 */
export async function findMatchingAutoResponse(
  instanceId: number,
  messageText: string
): Promise<AutoResponseMatch | null> {
  try {
    const autoResponses = await getAutoResponsesByInstanceId(instanceId);
    const activeResponses = autoResponses.filter(ar => ar.isActive);

    // Normalizar el texto del mensaje para búsqueda
    const normalizedMessage = messageText.toLowerCase().trim();

    // Buscar coincidencias en orden de especificidad
    // 1. Coincidencia exacta
    for (const ar of activeResponses) {
      if (ar.matchType === 'exact') {
        const keyword = (ar.keyword as string).toLowerCase().trim();
        if (keyword === normalizedMessage) {
          return {
            id: ar.id,
            response: ar.response as string,
            matchType: ar.matchType,
          };
        }
      }
    }

    // 2. Comienza con
    for (const ar of activeResponses) {
      if (ar.matchType === 'startsWith') {
        const keyword = (ar.keyword as string).toLowerCase().trim();
        if (normalizedMessage.startsWith(keyword)) {
          return {
            id: ar.id,
            response: ar.response as string,
            matchType: ar.matchType,
          };
        }
      }
    }

    // 3. Contiene
    for (const ar of activeResponses) {
      if (ar.matchType === 'contains') {
        const keyword = (ar.keyword as string).toLowerCase().trim();
        if (normalizedMessage.includes(keyword)) {
          return {
            id: ar.id,
            response: ar.response as string,
            matchType: ar.matchType,
          };
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error finding matching auto response:', error);
    return null;
  }
}

/**
 * Procesar un mensaje entrante y enviar autorespuesta si aplica
 */
export async function processIncomingMessage(
  instanceId: number,
  fromPhoneNumber: string,
  messageText: string
): Promise<{ responded: boolean; autoResponseId?: number }> {
  try {
    // Buscar autorespuesta coincidente
    const match = await findMatchingAutoResponse(instanceId, messageText);

    if (!match) {
      return { responded: false };
    }

    // Enviar respuesta automática
    const result = await sendMessage(String(instanceId), fromPhoneNumber, match.response);

    if (result.success) {
      // Registrar el mensaje de respuesta en la base de datos
      await createMessage({
        instanceId,
        fromNumber: 'AUTO_RESPONSE',
        toNumber: fromPhoneNumber,
        content: match.response,
        messageType: 'text',
        direction: 'outgoing',
        status: 'sent',
      });

      console.log(`[AutoResponse] Sent response to ${fromPhoneNumber} for auto-response ${match.id}`);

      return { responded: true, autoResponseId: match.id };
    }

    return { responded: false };
  } catch (error) {
    console.error('Error processing incoming message:', error);
    return { responded: false };
  }
}

/**
 * Validar una autorespuesta antes de guardarla
 */
export function validateAutoResponse(keyword: string, response: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!keyword || keyword.trim().length === 0) {
    errors.push('Keyword is required');
  }

  if (keyword.trim().length > 255) {
    errors.push('Keyword must be less than 255 characters');
  }

  if (!response || response.trim().length === 0) {
    errors.push('Response is required');
  }

  if (response.trim().length > 4096) {
    errors.push('Response must be less than 4096 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Reemplazar variables en una respuesta automática
 */
export function replaceVariablesInResponse(
  response: string,
  variables: Record<string, string>
): string {
  let result = response;

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regex, value);
  }

  return result;
}

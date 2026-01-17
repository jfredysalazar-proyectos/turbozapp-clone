import * as qrcode from 'qrcode';
import { updateWhatsappInstance, getWhatsappInstanceById } from './db';

// Tipos simples para las instancias
interface WhatsAppClientInstance {
  id: number;
  status: 'disconnected' | 'connecting' | 'connected' | 'error' | 'qr_ready';
  qrCode?: string;
  phoneNumber?: string;
  errorMessage?: string;
  createdAt: Date;
}

// Almacenar instancias en memoria (en producción usar Redis)
const clientInstances = new Map<number, WhatsAppClientInstance>();

/**
 * Inicializar una instancia de WhatsApp
 * En producción, esto se integraría con whatsapp-web.js
 */
export async function initializeWhatsAppInstance(instanceId: number, userId: number) {
  try {
    // Verificar si ya existe una instancia
    if (clientInstances.has(instanceId)) {
      const existing = clientInstances.get(instanceId);
      if (existing?.status === 'connected') {
        return { success: true, message: 'Instance already initialized' };
      }
    }

    // Crear instancia simulada (en producción, aquí se usaría whatsapp-web.js)
    const instance: WhatsAppClientInstance = {
      id: instanceId,
      status: 'qr_ready',
      createdAt: new Date(),
    };

    // Generar QR simulado con qrcode
    const qrData = `https://turbozapp.local/qr/${instanceId}?timestamp=${Date.now()}`;
    let qrCodeDataUrl = '';

    try {
      qrCodeDataUrl = await qrcode.toDataURL(qrData);
    } catch (qrError) {
      console.warn('[WhatsApp] Error generating QR code, using fallback:', qrError);
      // Fallback: usar un QR simulado en texto
      qrCodeDataUrl = `data:text/plain;base64,${Buffer.from(qrData).toString('base64')}`;
    }

    clientInstances.set(instanceId, instance);

    // Guardar QR en la base de datos
    await updateWhatsappInstance(instanceId, {
      qrCode: qrCodeDataUrl,
      status: 'qr_ready',
    });

    instance.qrCode = qrCodeDataUrl;

    console.log(`[WhatsApp] Instance ${instanceId} initialized with QR code`);

    return { 
      success: true, 
      message: 'Instance initialization started',
      qrCode: qrCodeDataUrl,
      status: 'qr_ready'
    };
  } catch (error) {
    console.error(`[WhatsApp] Error initializing instance ${instanceId}:`, error);

    await updateWhatsappInstance(instanceId, {
      status: 'error',
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Obtener instancia de cliente
 */
export async function getClientInstance(instanceId: number) {
  return clientInstances.get(instanceId) || null;
}

/**
 * Enviar mensaje de texto
 */
export async function sendMessage(instanceId: number, phoneNumber: string, message: string) {
  try {
    const instance = await getClientInstance(instanceId);
    if (!instance || instance.status !== 'connected') {
      return { success: false, error: 'Client not initialized or not ready' };
    }

    // En producción, aquí se enviaría el mensaje real a través de whatsapp-web.js
    console.log(`[WhatsApp] Sending message to ${phoneNumber}: ${message}`);

    return { success: true, messageId: `msg_${Date.now()}` };
  } catch (error) {
    console.error(`[WhatsApp] Error sending message from instance ${instanceId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Enviar mensaje con multimedia
 */
export async function sendMediaMessage(
  instanceId: number,
  phoneNumber: string,
  mediaUrl: string,
  caption?: string
) {
  try {
    const instance = await getClientInstance(instanceId);
    if (!instance || instance.status !== 'connected') {
      return { success: false, error: 'Client not initialized or not ready' };
    }

    console.log(`[WhatsApp] Sending media to ${phoneNumber}: ${mediaUrl}`);

    return { success: true, messageId: `msg_${Date.now()}` };
  } catch (error) {
    console.error(`[WhatsApp] Error sending media from instance ${instanceId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Desconectar una instancia
 */
export async function disconnectInstance(instanceId: number) {
  try {
    clientInstances.delete(instanceId);

    await updateWhatsappInstance(instanceId, {
      status: 'disconnected',
      errorMessage: null,
    });

    console.log(`[WhatsApp] Instance ${instanceId} disconnected`);

    return { success: true, message: 'Instance disconnected' };
  } catch (error) {
    console.error(`[WhatsApp] Error disconnecting instance ${instanceId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Obtener estado de una instancia
 */
export async function getInstanceStatus(instanceId: number) {
  try {
    const dbInstance = await getWhatsappInstanceById(instanceId);
    if (!dbInstance) {
      return { success: false, error: 'Instance not found' };
    }

    const clientInstance = clientInstances.get(instanceId);

    return {
      success: true,
      status: dbInstance.status,
      phoneNumber: dbInstance.phoneNumber,
      qrCode: dbInstance.qrCode,
      isReady: clientInstance?.status === 'connected',
      lastActivity: dbInstance.lastActivity,
      errorMessage: dbInstance.errorMessage,
    };
  } catch (error) {
    console.error(`[WhatsApp] Error getting instance status ${instanceId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Simular conexión exitosa de una instancia (para pruebas)
 */
export async function simulateInstanceConnection(instanceId: number, phoneNumber: string) {
  try {
    const instance = clientInstances.get(instanceId);
    if (!instance) {
      return { success: false, error: 'Instance not found' };
    }

    instance.status = 'connected';
    instance.phoneNumber = phoneNumber;
    instance.qrCode = undefined;

    await updateWhatsappInstance(instanceId, {
      status: 'connected',
      phoneNumber: phoneNumber,
      qrCode: null,
      errorMessage: null,
      lastActivity: new Date(),
    });

    console.log(`[WhatsApp] Instance ${instanceId} simulated connection with ${phoneNumber}`);

    return { success: true, message: 'Instance connected' };
  } catch (error) {
    console.error(`[WhatsApp] Error simulating connection for instance ${instanceId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Reinicializar todas las instancias al iniciar el servidor
 */
export async function reinitializeAllInstances() {
  try {
    console.log('[WhatsApp] Reinitializing all instances...');
    // En producción, cargar instancias activas de la base de datos
    // y reinicializarlas
  } catch (error) {
    console.error('[WhatsApp] Error reinitializing instances:', error);
  }
}

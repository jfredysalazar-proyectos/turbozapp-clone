import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Tipos para instancias
interface WhatsAppInstance {
  id: string;
  phoneNumber?: string;
  status: 'disconnected' | 'connecting' | 'connected' | 'error' | 'qr_ready';
  qrCode?: string;
  client?: any;
  createdAt: Date;
  updatedAt: Date;
}

// Obtener directorio actual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Almacenamiento en memoria para instancias
const instancesStore = new Map<string, WhatsAppInstance>();

// Importar whatsapp-web.js de forma dinámica
let Client: any;
let LocalAuth: any;

async function initializeWhatsAppLib() {
  try {
    // Intentar importar whatsapp-web.js
    const wweb = await import('whatsapp-web.js');
    Client = wweb.Client;
    LocalAuth = wweb.LocalAuth;
    console.log('[WhatsApp] whatsapp-web.js library loaded successfully');
    return true;
  } catch (error) {
    console.error('[WhatsApp] Error loading whatsapp-web.js:', error);
    return false;
  }
}

// Inicializar la librería al cargar el módulo
let libReady = false;
initializeWhatsAppLib().then(ready => {
  libReady = ready;
});

/**
 * Genera un ID único para la instancia
 */
function generateInstanceId(): string {
  return `inst_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Obtiene la ruta de sesión para una instancia
 */
function getSessionPath(instanceId: string): string {
  return path.join(__dirname, '..', 'sessions', instanceId);
}

/**
 * Crea una nueva instancia de WhatsApp
 */
export async function createWhatsAppInstance(userId: number, name: string): Promise<{
  success: boolean;
  instance?: WhatsAppInstance;
  error?: string;
}> {
  if (!libReady) {
    return { success: false, error: 'WhatsApp library not ready' };
  }

  try {
    const instanceId = generateInstanceId();
    const sessionPath = getSessionPath(instanceId);

    // Crear directorio de sesión
    if (!fs.existsSync(sessionPath)) {
      fs.mkdirSync(sessionPath, { recursive: true });
    }

    // Crear cliente de WhatsApp
    const client = new Client({
      authStrategy: new LocalAuth({ clientId: instanceId }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      },
    });

    // Manejar evento de QR
    client.on('qr', (qr: string) => {
      console.log(`[WhatsApp] QR code generated for instance ${instanceId}`);
      const instance = instancesStore.get(instanceId);
      if (instance) {
        instance.qrCode = qr;
        instance.status = 'qr_ready';
        instance.updatedAt = new Date();
      }
    });

    // Manejar evento de listo
    client.on('ready', () => {
      console.log(`[WhatsApp] Instance ${instanceId} is ready`);
      const instance = instancesStore.get(instanceId);
      if (instance) {
        instance.status = 'connected';
        instance.updatedAt = new Date();
        
        // Obtener información del usuario
        client.getMe().then((me: any) => {
          instance.phoneNumber = me.number;
          console.log(`[WhatsApp] Instance ${instanceId} connected with phone: ${me.number}`);
        }).catch((err: any) => {
          console.error(`[WhatsApp] Error getting phone number for ${instanceId}:`, err);
        });
      }
    });

    // Manejar evento de autenticación fallida
    client.on('auth_failure', (msg: string) => {
      console.error(`[WhatsApp] Auth failure for instance ${instanceId}:`, msg);
      const instance = instancesStore.get(instanceId);
      if (instance) {
        instance.status = 'error';
        instance.updatedAt = new Date();
      }
    });

    // Manejar evento de desconexión
    client.on('disconnected', (reason: string) => {
      console.log(`[WhatsApp] Instance ${instanceId} disconnected:`, reason);
      const instance = instancesStore.get(instanceId);
      if (instance) {
        instance.status = 'disconnected';
        instance.updatedAt = new Date();
      }
    });

    // Manejar errores
    client.on('error', (error: any) => {
      console.error(`[WhatsApp] Error in instance ${instanceId}:`, error);
      const instance = instancesStore.get(instanceId);
      if (instance) {
        instance.status = 'error';
        instance.updatedAt = new Date();
      }
    });

    // Crear instancia en memoria
    const instance: WhatsAppInstance = {
      id: instanceId,
      status: 'connecting',
      client,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    instancesStore.set(instanceId, instance);

    // Inicializar cliente
    await client.initialize();

    return { success: true, instance };
  } catch (error) {
    console.error('[WhatsApp] Error creating instance:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Obtiene una instancia por ID
 */
export async function getInstanceById(instanceId: string): Promise<WhatsAppInstance | null> {
  return instancesStore.get(instanceId) || null;
}

/**
 * Obtiene todas las instancias
 */
export async function getAllInstances(): Promise<WhatsAppInstance[]> {
  return Array.from(instancesStore.values());
}

/**
 * Obtiene el código QR de una instancia
 */
export async function getInstanceQR(instanceId: string): Promise<string | null> {
  const instance = instancesStore.get(instanceId);
  return instance?.qrCode || null;
}

/**
 * Obtiene el estado de una instancia
 */
export async function getInstanceStatus(instanceId: string): Promise<string | null> {
  const instance = instancesStore.get(instanceId);
  return instance?.status || null;
}

/**
 * Envía un mensaje desde una instancia
 */
export async function sendMessage(
  instanceId: string,
  to: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const instance = instancesStore.get(instanceId);

    if (!instance) {
      return { success: false, error: 'Instance not found' };
    }

    if (instance.status !== 'connected' || !instance.client) {
      return { success: false, error: 'Instance is not connected' };
    }

    // Asegurar que el número tiene formato correcto
    let chatId = to;
    if (!to.includes('@')) {
      chatId = `${to}@c.us`;
    }

    const msg = await instance.client.sendMessage(chatId, message);
    
    return { 
      success: true, 
      messageId: msg.id.id 
    };
  } catch (error) {
    console.error(`[WhatsApp] Error sending message from instance ${instanceId}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Envía un mensaje con multimedia
 */
export async function sendMediaMessage(
  instanceId: string,
  to: string,
  mediaUrl: string,
  caption?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const instance = instancesStore.get(instanceId);

    if (!instance) {
      return { success: false, error: 'Instance not found' };
    }

    if (instance.status !== 'connected' || !instance.client) {
      return { success: false, error: 'Instance is not connected' };
    }

    // Asegurar que el número tiene formato correcto
    let chatId = to;
    if (!to.includes('@')) {
      chatId = `${to}@c.us`;
    }

    const MessageMedia = (await import('whatsapp-web.js')).MessageMedia;
    const media = await MessageMedia.fromUrl(mediaUrl);
    const msg = await instance.client.sendMessage(chatId, media, { caption });

    return { 
      success: true, 
      messageId: msg.id.id 
    };
  } catch (error) {
    console.error(`[WhatsApp] Error sending media from instance ${instanceId}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Desconecta una instancia
 */
export async function disconnectInstance(instanceId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const instance = instancesStore.get(instanceId);

    if (!instance) {
      return { success: false, error: 'Instance not found' };
    }

    if (instance.client) {
      await instance.client.destroy();
    }

    instancesStore.delete(instanceId);

    // Limpiar archivos de sesión
    const sessionPath = getSessionPath(instanceId);
    if (fs.existsSync(sessionPath)) {
      fs.rmSync(sessionPath, { recursive: true, force: true });
    }

    console.log(`[WhatsApp] Instance ${instanceId} disconnected`);

    return { success: true };
  } catch (error) {
    console.error(`[WhatsApp] Error disconnecting instance ${instanceId}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Obtiene estadísticas de una instancia
 */
export async function getInstanceStats(instanceId: string): Promise<{
  messagesSent: number;
  messagesReceived: number;
  chatsCount: number;
} | null> {
  try {
    const instance = instancesStore.get(instanceId);

    if (!instance || !instance.client || instance.status !== 'connected') {
      return null;
    }

    const chats = await instance.client.getChats();
    
    return {
      messagesSent: 0,
      messagesReceived: 0,
      chatsCount: chats.length,
    };
  } catch (error) {
    console.error(`[WhatsApp] Error getting stats for instance ${instanceId}:`, error);
    return null;
  }
}

/**
 * Reinicializa todas las instancias activas
 */
export async function reinitializeAllInstances() {
  try {
    console.log('[WhatsApp] Reinitializing all instances...');
    
    // Obtener todas las carpetas de sesión
    const sessionsDir = path.join(__dirname, '..', 'sessions');
    
    if (fs.existsSync(sessionsDir)) {
      const sessionDirs = fs.readdirSync(sessionsDir);
      
      for (const sessionId of sessionDirs) {
        try {
          await createWhatsAppInstance(0, `Restored Instance ${sessionId}`);
        } catch (error) {
          console.error(`[WhatsApp] Error reinitializing session ${sessionId}:`, error);
        }
      }
    }
  } catch (error) {
    console.error('[WhatsApp] Error reinitializing instances:', error);
  }
}

export type { WhatsAppInstance };

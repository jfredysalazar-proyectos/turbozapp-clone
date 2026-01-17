# Documentación de API REST - TurboZapp Clone

## Introducción

La API REST de TurboZapp Clone permite integrar la plataforma de automatización de WhatsApp en tus aplicaciones. Esta documentación cubre todos los endpoints disponibles, autenticación, webhooks y ejemplos de uso.

**Base URL:** `https://api.turbozapp.com/v1`

**Versión:** 1.0.0

---

## Autenticación

Todos los endpoints de la API requieren autenticación mediante Bearer token. Incluye tu clave de API en el header `Authorization`:

```bash
curl -H "Authorization: Bearer sk_your_api_key_here" \
  https://api.turbozapp.com/v1/messages
```

### Obtener una Clave de API

1. Inicia sesión en tu cuenta de TurboZapp
2. Ve a **Configuración → API Management**
3. Haz clic en **Nueva Clave**
4. Guarda la clave en un lugar seguro (solo se muestra una vez)

---

## Límites de Rate

La API implementa límites de velocidad para garantizar estabilidad:

- **Solicitudes por minuto:** 100
- **Mensajes por hora:** 1,000
- **Contactos por día:** 10,000

Cuando alcances el límite, recibirás una respuesta `429 Too Many Requests`.

---

## Respuestas de API

### Formato de Respuesta Exitosa

```json
{
  "success": true,
  "data": {
    "id": "msg_123456",
    "status": "sent",
    "timestamp": "2024-01-17T12:00:00Z"
  },
  "timestamp": "2024-01-17T12:00:00Z",
  "requestId": "req_abc123"
}
```

### Formato de Respuesta con Error

```json
{
  "success": false,
  "error": "Invalid API key",
  "timestamp": "2024-01-17T12:00:00Z",
  "requestId": "req_abc123"
}
```

---

## Códigos de Estado HTTP

| Código | Significado |
|--------|-------------|
| 200 | Solicitud exitosa |
| 201 | Recurso creado |
| 400 | Solicitud inválida |
| 401 | No autenticado |
| 403 | No autorizado |
| 404 | Recurso no encontrado |
| 429 | Demasiadas solicitudes |
| 500 | Error del servidor |

---

## Endpoints

### Mensajes

#### Enviar Mensaje

```
POST /messages/send
```

**Parámetros:**

```json
{
  "instanceId": "inst_123456",
  "to": "5491234567890",
  "message": "Hola, este es un mensaje de prueba",
  "mediaUrl": "https://example.com/image.jpg" // Opcional
}
```

**Respuesta:**

```json
{
  "success": true,
  "data": {
    "id": "msg_123456",
    "status": "sent",
    "timestamp": "2024-01-17T12:00:00Z"
  }
}
```

#### Listar Mensajes

```
GET /messages?limit=10&offset=0
```

**Parámetros de Query:**

- `limit` (número): Máximo 100, por defecto 20
- `offset` (número): Para paginación
- `instanceId` (string): Filtrar por instancia
- `status` (string): pending, sent, delivered, failed

#### Obtener Mensaje

```
GET /messages/:id
```

---

### Contactos

#### Crear Contacto

```
POST /contacts
```

**Parámetros:**

```json
{
  "phone": "5491234567890",
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "tags": ["cliente", "vip"],
  "customFields": {
    "empresa": "Acme Corp",
    "ciudad": "Buenos Aires"
  }
}
```

#### Listar Contactos

```
GET /contacts?limit=20&offset=0
```

#### Actualizar Contacto

```
PUT /contacts/:id
```

#### Eliminar Contacto

```
DELETE /contacts/:id
```

---

### Campañas

#### Crear Campaña

```
POST /campaigns
```

**Parámetros:**

```json
{
  "name": "Campaña de Bienvenida",
  "message": "Bienvenido a nuestro servicio",
  "contacts": ["cont_123", "cont_456"],
  "scheduleTime": "2024-01-20T10:00:00Z",
  "templateId": "tpl_123" // Opcional
}
```

#### Iniciar Campaña

```
POST /campaigns/:id/start
```

#### Pausar Campaña

```
POST /campaigns/:id/pause
```

#### Cancelar Campaña

```
POST /campaigns/:id/cancel
```

#### Obtener Estadísticas

```
GET /campaigns/:id/stats
```

---

### Instancias

#### Listar Instancias

```
GET /instances
```

#### Obtener Instancia

```
GET /instances/:id
```

#### Desconectar Instancia

```
POST /instances/:id/disconnect
```

---

### Plantillas

#### Crear Plantilla

```
POST /templates
```

**Parámetros:**

```json
{
  "name": "Confirmación de Pedido",
  "content": "Hola {{nombre}}, tu pedido #{{orderId}} ha sido confirmado",
  "category": "pedidos"
}
```

#### Listar Plantillas

```
GET /templates
```

#### Obtener Plantilla

```
GET /templates/:id
```

---

## Webhooks

Los webhooks permiten recibir eventos en tiempo real cuando ocurren acciones en tu cuenta.

### Eventos Disponibles

| Evento | Descripción |
|--------|-------------|
| `message.sent` | Se envió un mensaje |
| `message.received` | Se recibió un mensaje |
| `message.failed` | Falló el envío |
| `campaign.started` | Se inició una campaña |
| `campaign.completed` | Se completó una campaña |
| `instance.connected` | Se conectó una instancia |
| `instance.disconnected` | Se desconectó una instancia |
| `contact.added` | Se agregó un contacto |
| `contact.updated` | Se actualizó un contacto |

### Configurar Webhook

1. Ve a **API Management → Webhooks**
2. Haz clic en **Nuevo Webhook**
3. Ingresa tu URL y selecciona los eventos
4. Guarda el secreto en un lugar seguro

### Payload de Webhook

```json
{
  "event": "message.sent",
  "data": {
    "messageId": "msg_123456",
    "to": "5491234567890",
    "status": "sent",
    "timestamp": "2024-01-17T12:00:00Z"
  },
  "timestamp": "2024-01-17T12:00:00Z",
  "id": "evt_123456"
}
```

### Validar Firma de Webhook

Cada webhook incluye un header `X-Webhook-Signature` con una firma HMAC-SHA256. Valida así:

```javascript
const crypto = require('crypto');
const signature = req.headers['x-webhook-signature'];
const payload = JSON.stringify(req.body);
const secret = 'tu_webhook_secret';

const expectedSignature = crypto
  .createHmac('sha256', secret)
  .update(payload)
  .digest('hex');

if (signature !== expectedSignature) {
  throw new Error('Invalid webhook signature');
}
```

---

## Ejemplos de Uso

### JavaScript/Node.js

```javascript
const axios = require('axios');

const apiKey = 'sk_your_api_key_here';
const baseURL = 'https://api.turbozapp.com/v1';

// Enviar mensaje
async function sendMessage() {
  try {
    const response = await axios.post(
      `${baseURL}/messages/send`,
      {
        instanceId: 'inst_123456',
        to: '5491234567890',
        message: 'Hola desde la API'
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );
    console.log('Mensaje enviado:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

// Listar contactos
async function listContacts() {
  try {
    const response = await axios.get(
      `${baseURL}/contacts?limit=10`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );
    console.log('Contactos:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

sendMessage();
listContacts();
```

### Python

```python
import requests

api_key = 'sk_your_api_key_here'
base_url = 'https://api.turbozapp.com/v1'
headers = {'Authorization': f'Bearer {api_key}'}

# Enviar mensaje
def send_message():
    data = {
        'instanceId': 'inst_123456',
        'to': '5491234567890',
        'message': 'Hola desde Python'
    }
    response = requests.post(
        f'{base_url}/messages/send',
        json=data,
        headers=headers
    )
    print(response.json())

# Listar campañas
def list_campaigns():
    response = requests.get(
        f'{base_url}/campaigns',
        headers=headers
    )
    print(response.json())

send_message()
list_campaigns()
```

### cURL

```bash
# Enviar mensaje
curl -X POST https://api.turbozapp.com/v1/messages/send \
  -H "Authorization: Bearer sk_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "instanceId": "inst_123456",
    "to": "5491234567890",
    "message": "Hola desde cURL"
  }'

# Listar contactos
curl -X GET https://api.turbozapp.com/v1/contacts \
  -H "Authorization: Bearer sk_your_api_key_here"
```

---

## Manejo de Errores

### Errores Comunes

**401 Unauthorized**
```json
{
  "success": false,
  "error": "Invalid or expired API key"
}
```

**400 Bad Request**
```json
{
  "success": false,
  "error": "Missing required parameter: to"
}
```

**429 Too Many Requests**
```json
{
  "success": false,
  "error": "Rate limit exceeded. Try again in 60 seconds"
}
```

---

## Mejores Prácticas

1. **Seguridad:**
   - Guarda tus claves de API en variables de entorno
   - Nunca commits claves en repositorios
   - Rota tus claves regularmente

2. **Rendimiento:**
   - Usa paginación para listas grandes
   - Implementa reintentos con backoff exponencial
   - Cachea datos cuando sea posible

3. **Confiabilidad:**
   - Valida firmas de webhooks
   - Implementa idempotencia en tus solicitudes
   - Maneja errores de red gracefully

4. **Monitoreo:**
   - Registra todas las solicitudes de API
   - Monitorea tasas de error
   - Configura alertas para anomalías

---

## Soporte

- **Email:** support@turbozapp.com
- **Documentación:** https://docs.turbozapp.com
- **Estado:** https://status.turbozapp.com
- **Comunidad:** https://community.turbozapp.com

---

## Changelog

### v1.0.0 (2024-01-17)
- Lanzamiento inicial de la API REST
- Endpoints para mensajes, contactos, campañas e instancias
- Sistema de webhooks
- Autenticación por token
- Rate limiting

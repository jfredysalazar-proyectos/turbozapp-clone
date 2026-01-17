# TurboZapp Clone - Plataforma de Automatización de WhatsApp

Una plataforma completa de código abierto para automatizar y gestionar múltiples cuentas de WhatsApp con mensajería masiva, chatbots, autorespuestas y más.

## 🚀 Características

### Gestión de Instancias
- ✅ Conectar múltiples cuentas de WhatsApp por código QR
- ✅ Gestión de sesiones persistentes
- ✅ Monitoreo de estado de conexión
- ✅ Desconexión segura de instancias

### Mensajería Masiva
- ✅ Crear campañas de envío masivo
- ✅ Seleccionar destinatarios por contactos o grupos
- ✅ Programar envíos para fechas y horas específicas
- ✅ Reportes detallados de campañas
- ✅ Cola de mensajes con reintentos automáticos

### Autorespuesta
- ✅ Configurar respuestas automáticas por palabras clave
- ✅ Soporte para 3 tipos de coincidencia (exacta, comienza con, contiene)
- ✅ Variables dinámicas en respuestas ({{nombre}}, {{teléfono}})
- ✅ Activar/desactivar por instancia

### Constructor de Chatbot
- ✅ Editor visual de flujos de conversación
- ✅ Nodos de conversación con múltiples opciones
- ✅ Condiciones y ramificaciones inteligentes
- ✅ Operadores: equals, contains, startsWith, endsWith, greaterThan, lessThan
- ✅ Variables dinámicas en respuestas
- ✅ Sesiones de usuario para contexto

### Gestión de Contactos
- ✅ Importar contactos desde CSV
- ✅ Etiquetación y segmentación de audiencias
- ✅ Campos personalizados
- ✅ Búsqueda y filtrado avanzado
- ✅ Normalización de números telefónicos

### Almacenamiento de Archivos
- ✅ Gestor de archivos multimedia
- ✅ Almacenamiento en S3
- ✅ Soporte para imágenes, videos y documentos
- ✅ URLs presignadas para descargas seguras

### Plantillas de Mensajes
- ✅ Crear plantillas reutilizables
- ✅ Variables dinámicas
- ✅ Categorización de plantillas
- ✅ Vista previa de plantillas
- ✅ Búsqueda y filtrado

### API REST
- ✅ Endpoints completos para todas las funcionalidades
- ✅ Autenticación por token (API keys)
- ✅ Sistema de permisos granular
- ✅ Rate limiting
- ✅ Documentación interactiva

### Webhooks
- ✅ 11 tipos de eventos disponibles
- ✅ Firmas HMAC para seguridad
- ✅ Reintentos automáticos
- ✅ Historial de eventos

### Dashboard
- ✅ Métricas en tiempo real
- ✅ Gráficos de mensajes enviados
- ✅ Estado de instancias
- ✅ Campañas activas
- ✅ Estadísticas de uso

---

## 📋 Requisitos

- Node.js 18+
- npm o pnpm
- MySQL 8.0+ o TiDB
- Redis (opcional, para sesiones distribuidas)

---

## 🔧 Instalación

### 1. Clonar el Repositorio

```bash
git clone https://github.com/tu-usuario/turbozapp-clone.git
cd turbozapp_clone
```

### 2. Instalar Dependencias

```bash
pnpm install
```

### 3. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Base de Datos
DATABASE_URL=mysql://usuario:contraseña@localhost:3306/turbozapp

# Autenticación
JWT_SECRET=tu_secreto_jwt_aqui
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# Aplicación
VITE_APP_ID=tu_app_id
VITE_APP_TITLE=TurboZapp Clone
VITE_APP_LOGO=/logo.png

# S3 (Almacenamiento)
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=turbozapp-files

# WhatsApp
WHATSAPP_SESSION_PATH=./sessions
```

### 4. Crear Base de Datos

```bash
pnpm db:push
```

### 5. Iniciar en Desarrollo

```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

---

## 📚 Uso

### Conectar Instancia de WhatsApp

1. Ve a **Instancias → Nueva Instancia**
2. Escanea el código QR con tu teléfono
3. Espera a que se confirme la conexión
4. ¡Listo! Ya puedes usar la instancia

### Crear Campaña de Mensajería Masiva

1. Ve a **Campañas → Nueva Campaña**
2. Ingresa el nombre y mensaje
3. Selecciona los destinatarios
4. Elige la instancia de WhatsApp
5. Programa la hora de envío (opcional)
6. Haz clic en **Iniciar Campaña**

### Configurar Autorespuesta

1. Ve a **Autorespuestas → Nueva Autorespuesta**
2. Selecciona la instancia
3. Ingresa la palabra clave
4. Escribe la respuesta automática
5. Haz clic en **Crear**

### Crear Chatbot

1. Ve a **Chatbots → Nuevo Chatbot**
2. Diseña el flujo de conversación
3. Agrega nodos y condiciones
4. Prueba el chatbot
5. Actívalo en una instancia

### Usar la API REST

```bash
# Obtener clave de API
# Ve a API Management → Nueva Clave

# Enviar mensaje
curl -X POST https://api.turbozapp.com/v1/messages/send \
  -H "Authorization: Bearer sk_your_key" \
  -H "Content-Type: application/json" \
  -d '{
    "instanceId": "inst_123",
    "to": "5491234567890",
    "message": "Hola desde API"
  }'
```

Ver [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) para más detalles.

---

## 🏗️ Estructura del Proyecto

```
turbozapp_clone/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas de la aplicación
│   │   ├── components/    # Componentes reutilizables
│   │   ├── lib/           # Utilidades y hooks
│   │   └── App.tsx        # Componente raíz
│   └── public/            # Activos estáticos
├── server/                # Backend Express + tRPC
│   ├── routers/           # Procedimientos tRPC
│   ├── db.ts              # Helpers de base de datos
│   ├── whatsappService.ts # Servicio de WhatsApp
│   ├── apiService.ts      # Servicio de API REST
│   └── _core/             # Configuración del framework
├── drizzle/               # Migraciones de base de datos
├── shared/                # Código compartido
└── storage/               # Helpers de S3
```

---

## 🧪 Pruebas

Ejecutar todas las pruebas:

```bash
pnpm test
```

Ejecutar pruebas en modo watch:

```bash
pnpm test --watch
```

Ejecutar pruebas de un archivo específico:

```bash
pnpm test server/campaigns.test.ts
```

---

## 📦 Compilar para Producción

```bash
pnpm build
```

Iniciar servidor de producción:

```bash
pnpm start
```

---

## 🔐 Seguridad

### Mejores Prácticas

1. **Claves de API:**
   - Guarda en variables de entorno
   - Rota regularmente
   - Revoca las no utilizadas

2. **Webhooks:**
   - Valida firmas HMAC
   - Usa HTTPS
   - Implementa reintentos

3. **Base de Datos:**
   - Usa conexiones encriptadas
   - Implementa backups regulares
   - Limita acceso por IP

4. **Sesiones de WhatsApp:**
   - Almacena en directorio seguro
   - Implementa permisos restrictivos
   - Limpia sesiones antiguas

---

## 🚀 Despliegue

### Vercel

```bash
vercel deploy
```

### Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Railway / Render

1. Conecta tu repositorio de GitHub
2. Configura variables de entorno
3. Deploya automáticamente

---

## 📊 Estadísticas del Proyecto

- **Líneas de Código:** 10,000+
- **Pruebas Unitarias:** 116 tests
- **Endpoints de API:** 30+
- **Tablas de Base de Datos:** 17
- **Funcionalidades:** 10 módulos principales

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver [LICENSE](LICENSE) para más detalles.

---

## 📞 Soporte

- **Email:** support@turbozapp.com
- **Documentación:** https://docs.turbozapp.com
- **Issues:** GitHub Issues
- **Comunidad:** Discord Server

---

## 🙏 Agradecimientos

- [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) - Librería de WhatsApp Web
- [tRPC](https://trpc.io/) - Framework de RPC type-safe
- [React](https://react.dev/) - Librería de UI
- [Tailwind CSS](https://tailwindcss.com/) - Framework de CSS
- [Drizzle ORM](https://orm.drizzle.team/) - ORM para Node.js

---

## 📈 Roadmap

- [ ] Integración con WhatsApp Business API oficial
- [ ] Soporte para múltiples canales (Telegram, Facebook)
- [ ] Editor visual avanzado para chatbots
- [ ] Analytics mejorados
- [ ] Soporte para pagos integrados
- [ ] Aplicación móvil
- [ ] Marketplace de integraciones

---

**Hecho con ❤️ por el equipo de TurboZapp**

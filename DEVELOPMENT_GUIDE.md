# Guía de Desarrollo - TurboZapp Clone

Esta guía proporciona instrucciones detalladas para desarrolladores que deseen contribuir o extender la plataforma.

---

## 🏗️ Arquitectura

### Stack Tecnológico

- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui
- **Backend:** Express 4 + tRPC 11 + Node.js
- **Base de Datos:** MySQL 8 / TiDB + Drizzle ORM
- **Almacenamiento:** AWS S3
- **Autenticación:** OAuth con Manus
- **Testing:** Vitest

### Flujo de Datos

```
Cliente (React)
    ↓
tRPC Client
    ↓
Express Server
    ↓
tRPC Router
    ↓
Database / External Services
    ↓
Response
```

---

## 📁 Estructura de Carpetas

```
server/
├── _core/                 # Framework core (no modificar)
│   ├── index.ts          # Punto de entrada del servidor
│   ├── context.ts        # Contexto de tRPC
│   ├── trpc.ts           # Configuración de tRPC
│   ├── env.ts            # Variables de entorno
│   ├── cookies.ts        # Gestión de cookies
│   ├── llm.ts            # Integración con LLM
│   ├── notification.ts   # Sistema de notificaciones
│   ├── map.ts            # Integración con Maps
│   └── voiceTranscription.ts
├── routers/              # Procedimientos tRPC
│   ├── whatsapp.ts       # Gestión de instancias
│   ├── campaigns.ts      # Campañas de mensajería
│   ├── contacts.ts       # Gestión de contactos
│   ├── autoResponses.ts  # Autorespuestas
│   ├── chatbots.ts       # Chatbots
│   ├── files.ts          # Gestión de archivos
│   ├── templates.ts      # Plantillas
│   └── api.ts            # API REST
├── db.ts                 # Helpers de base de datos
├── whatsappService.ts    # Servicio de WhatsApp
├── autoResponseService.ts # Servicio de autorespuesta
├── chatbotService.ts     # Servicio de chatbot
├── fileService.ts        # Servicio de archivos
├── templateService.ts    # Servicio de plantillas
├── apiService.ts         # Servicio de API
└── *.test.ts             # Pruebas unitarias

client/
├── src/
│   ├── pages/            # Componentes de página
│   │   ├── Home.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Instances.tsx
│   │   ├── Campaigns.tsx
│   │   ├── Contacts.tsx
│   │   ├── AutoResponses.tsx
│   │   ├── Chatbots.tsx
│   │   ├── FileManager.tsx
│   │   ├── Templates.tsx
│   │   └── APIManagement.tsx
│   ├── components/       # Componentes reutilizables
│   │   ├── DashboardLayout.tsx
│   │   ├── ui/          # shadcn/ui components
│   │   └── ...
│   ├── lib/             # Utilidades
│   │   ├── trpc.ts      # Cliente tRPC
│   │   └── ...
│   ├── contexts/        # React contexts
│   ├── hooks/           # Custom hooks
│   ├── App.tsx          # Componente raíz
│   ├── main.tsx         # Punto de entrada
│   └── index.css        # Estilos globales
└── public/              # Activos estáticos

drizzle/
├── schema.ts            # Definición de tablas
└── migrations/          # Archivos de migración

shared/
├── const.ts             # Constantes compartidas
└── types.ts             # Tipos compartidos
```

---

## 🔄 Flujo de Desarrollo

### 1. Agregar Nueva Funcionalidad

#### Paso 1: Actualizar Base de Datos

Edita `drizzle/schema.ts`:

```typescript
export const newFeature = mysqlTable('new_feature', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('userId').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
});

export type NewFeature = typeof newFeature.$inferSelect;
```

Aplica migraciones:

```bash
pnpm db:push
```

#### Paso 2: Crear Helpers de Base de Datos

Agrega a `server/db.ts`:

```typescript
export async function createNewFeature(userId: number, data: InsertNewFeature) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.insert(newFeature).values({
    userId,
    ...data,
  });

  return result;
}

export async function getNewFeaturesByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(newFeature)
    .where(eq(newFeature.userId, userId));
}
```

#### Paso 3: Crear Router tRPC

Crea `server/routers/newFeature.ts`:

```typescript
import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { createNewFeature, getNewFeaturesByUser } from '../db';

export const newFeatureRouter = router({
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createNewFeature(ctx.user.id, input);
        return { success: true, data: result };
      } catch (error) {
        throw new Error('Failed to create feature');
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      const data = await getNewFeaturesByUser(ctx.user.id);
      return { success: true, data };
    } catch (error) {
      throw new Error('Failed to list features');
    }
  }),
});
```

Agrega a `server/routers.ts`:

```typescript
import { newFeatureRouter } from './routers/newFeature';

export const appRouter = router({
  // ... otros routers
  newFeature: newFeatureRouter,
});
```

#### Paso 4: Crear Pruebas Unitarias

Crea `server/newFeature.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';

describe('newFeature router', () => {
  it('should create a new feature', async () => {
    // Test implementation
  });

  it('should list features for user', async () => {
    // Test implementation
  });
});
```

Ejecuta pruebas:

```bash
pnpm test
```

#### Paso 5: Crear Interfaz de Usuario

Crea `client/src/pages/NewFeature.tsx`:

```typescript
import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';

export default function NewFeature() {
  const { data } = trpc.newFeature.list.useQuery();
  const createMutation = trpc.newFeature.create.useMutation();

  return (
    <DashboardLayout>
      <h1>Nueva Funcionalidad</h1>
      {/* UI implementation */}
    </DashboardLayout>
  );
}
```

Agrega ruta a `client/src/App.tsx`:

```typescript
import NewFeature from './pages/NewFeature';

<Route path="/new-feature" component={NewFeature} />
```

---

## 🧪 Testing

### Escribir Pruebas Unitarias

```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Feature Name', () => {
  let testData: any;

  beforeEach(() => {
    testData = {
      id: 1,
      name: 'Test',
    };
  });

  it('should do something', () => {
    expect(testData.name).toBe('Test');
  });

  it('should handle errors', () => {
    expect(() => {
      throw new Error('Test error');
    }).toThrow('Test error');
  });
});
```

### Ejecutar Pruebas

```bash
# Todas las pruebas
pnpm test

# Modo watch
pnpm test --watch

# Archivo específico
pnpm test server/campaigns.test.ts

# Con cobertura
pnpm test --coverage
```

---

## 🎨 Componentes UI

### Usar shadcn/ui

```typescript
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mi Componente</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Ingresa algo" />
        <Button>Enviar</Button>
      </CardContent>
    </Card>
  );
}
```

### Estilos con Tailwind

```typescript
<div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
  <p className="text-sm font-semibold text-blue-900">Título</p>
  <Button variant="outline" size="sm">Acción</Button>
</div>
```

---

## 🔌 Integración de Servicios Externos

### Agregar Nuevo Servicio

1. Crea archivo `server/myService.ts`
2. Implementa funciones del servicio
3. Exporta desde `server/routers/myRouter.ts`
4. Usa en componentes React con `trpc.myRouter.myProcedure`

### Ejemplo: Servicio de Email

```typescript
// server/emailService.ts
export async function sendEmail(to: string, subject: string, body: string) {
  // Implementación
}

// server/routers/email.ts
export const emailRouter = router({
  send: protectedProcedure
    .input(z.object({
      to: z.string().email(),
      subject: z.string(),
      body: z.string(),
    }))
    .mutation(async ({ input }) => {
      return await sendEmail(input.to, input.subject, input.body);
    }),
});
```

---

## 📝 Convenciones de Código

### Nombres

- **Funciones:** camelCase (`getUserById`, `createCampaign`)
- **Clases:** PascalCase (`UserService`, `CampaignManager`)
- **Constantes:** UPPER_SNAKE_CASE (`MAX_RETRIES`, `DEFAULT_TIMEOUT`)
- **Archivos:** camelCase.ts (`userService.ts`, `campaignRouter.ts`)

### Estructura de Funciones

```typescript
/**
 * Descripción breve de qué hace la función
 * @param param1 - Descripción del parámetro
 * @returns Descripción del retorno
 */
export async function myFunction(param1: string): Promise<Result> {
  try {
    // Implementación
    return result;
  } catch (error) {
    console.error('Error in myFunction:', error);
    throw new Error('User-friendly error message');
  }
}
```

### Manejo de Errores

```typescript
try {
  const result = await someOperation();
  return { success: true, data: result };
} catch (error) {
  console.error('Operation failed:', error);
  throw new Error(
    error instanceof Error ? error.message : 'Unknown error occurred'
  );
}
```

---

## 🚀 Performance

### Optimizaciones

1. **Queries de Base de Datos:**
   - Usa índices en columnas frecuentes
   - Evita N+1 queries
   - Implementa paginación

2. **Frontend:**
   - Usa `useMemo` para cálculos costosos
   - Implementa lazy loading
   - Optimiza re-renders

3. **API:**
   - Implementa caching
   - Usa compresión gzip
   - Limita tamaño de respuestas

---

## 🔒 Seguridad

### Validación de Entrada

```typescript
const schema = z.object({
  email: z.string().email(),
  age: z.number().int().min(0).max(150),
  password: z.string().min(8),
});

const data = schema.parse(input); // Lanza error si inválido
```

### Protección de Datos

- Nunca expongas datos sensibles en logs
- Usa HTTPS en producción
- Valida permisos en backend
- Sanitiza entrada de usuario

---

## 📚 Recursos

- [tRPC Documentation](https://trpc.io/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Drizzle ORM](https://orm.drizzle.team/docs)
- [shadcn/ui](https://ui.shadcn.com)

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crea rama: `git checkout -b feature/my-feature`
3. Commit: `git commit -am 'Add feature'`
4. Push: `git push origin feature/my-feature`
5. Pull Request

---

**Happy coding! 🚀**

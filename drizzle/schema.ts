import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  boolean,
  json,
  decimal,
  longtext,
  index,
  uniqueIndex
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * WhatsApp Instances - Conexiones de WhatsApp para cada usuario
 */
export const whatsappInstances = mysqlTable("whatsapp_instances", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  instanceName: varchar("instanceName", { length: 255 }).notNull(),
  instanceId: varchar("instanceId", { length: 255 }).notNull().unique(),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  status: mysqlEnum("status", ["disconnected", "connecting", "connected", "error", "qr_ready"]).default("disconnected").notNull(),
  sessionData: longtext("sessionData"), // Almacena datos de sesión encriptados
  qrCode: longtext("qrCode"), // Almacena el código QR en base64
  lastActivity: timestamp("lastActivity"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId").on(table.userId),
  statusIdx: index("idx_status").on(table.status),
}));

export type WhatsappInstance = typeof whatsappInstances.$inferSelect;
export type InsertWhatsappInstance = typeof whatsappInstances.$inferInsert;

/**
 * Contacts - Gestión de contactos
 */
export const contacts = mysqlTable("contacts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }),
  tags: json("tags").$type<string[]>(), // Array de etiquetas
  customFields: json("customFields").$type<Record<string, string>>(), // Campos personalizados
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_contacts").on(table.userId),
  phoneIdx: uniqueIndex("idx_phone_user").on(table.userId, table.phoneNumber),
}));

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = typeof contacts.$inferInsert;

/**
 * Contact Groups - Segmentación de audiencias
 */
export const contactGroups = mysqlTable("contact_groups", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  contactCount: int("contactCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_groups").on(table.userId),
}));

export type ContactGroup = typeof contactGroups.$inferSelect;
export type InsertContactGroup = typeof contactGroups.$inferInsert;

/**
 * Contact Group Members - Relación entre contactos y grupos
 */
export const contactGroupMembers = mysqlTable("contact_group_members", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  contactId: int("contactId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  groupIdIdx: index("idx_groupId").on(table.groupId),
  contactIdIdx: index("idx_contactId").on(table.contactId),
}));

export type ContactGroupMember = typeof contactGroupMembers.$inferSelect;
export type InsertContactGroupMember = typeof contactGroupMembers.$inferInsert;

/**
 * Message Templates - Plantillas de mensajes reutilizables
 */
export const messageTemplates = mysqlTable("message_templates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  content: longtext("content").notNull(),
  variables: json("variables").$type<string[]>(), // Variables dinámicas como {{nombre}}, {{email}}
  category: varchar("category", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_templates").on(table.userId),
}));

export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type InsertMessageTemplate = typeof messageTemplates.$inferInsert;

/**
 * Campaigns - Campañas de mensajería masiva
 */
export const campaigns = mysqlTable("campaigns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  instanceId: int("instanceId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  templateId: int("templateId"),
  status: mysqlEnum("status", ["draft", "scheduled", "running", "paused", "completed", "failed"]).default("draft").notNull(),
  scheduledAt: timestamp("scheduledAt"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  totalRecipients: int("totalRecipients").default(0),
  sentCount: int("sentCount").default(0),
  failedCount: int("failedCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_campaigns").on(table.userId),
  statusIdx: index("idx_status_campaigns").on(table.status),
}));

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;

/**
 * Campaign Recipients - Destinatarios de una campaña
 */
export const campaignRecipients = mysqlTable("campaign_recipients", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  contactId: int("contactId").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "delivered", "read"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  campaignIdIdx: index("idx_campaignId").on(table.campaignId),
  statusIdx: index("idx_status_recipients").on(table.status),
}));

export type CampaignRecipient = typeof campaignRecipients.$inferSelect;
export type InsertCampaignRecipient = typeof campaignRecipients.$inferInsert;

/**
 * Auto-Responses - Configuración de autorespuestas
 */
export const autoResponses = mysqlTable("auto_responses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  instanceId: int("instanceId").notNull(),
  keyword: varchar("keyword", { length: 255 }).notNull(),
  response: longtext("response").notNull(),
  isActive: boolean("isActive").default(true),
  matchType: mysqlEnum("matchType", ["exact", "contains", "startsWith"]).default("contains").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_autoresponse").on(table.userId),
  instanceIdIdx: index("idx_instanceId_autoresponse").on(table.instanceId),
}));

export type AutoResponse = typeof autoResponses.$inferSelect;
export type InsertAutoResponse = typeof autoResponses.$inferInsert;

/**
 * Chatbot Flows - Flujos de conversación del chatbot
 */
export const chatbotFlows = mysqlTable("chatbot_flows", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  instanceId: int("instanceId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  flowData: longtext("flowData"), // Estructura del flujo (nodos, conexiones, etc.) - JSON serializado
  isActive: boolean("isActive").default(true),
  startNodeId: varchar("startNodeId", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_flows").on(table.userId),
  instanceIdIdx: index("idx_instanceId_flows").on(table.instanceId),
}));

export type ChatbotFlow = typeof chatbotFlows.$inferSelect;
export type InsertChatbotFlow = typeof chatbotFlows.$inferInsert;

/**
 * Chatbot Sessions - Sesiones activas de conversación
 */
export const chatbotSessions = mysqlTable("chatbot_sessions", {
  id: int("id").autoincrement().primaryKey(),
  flowId: int("flowId").notNull(),
  contactPhoneNumber: varchar("contactPhoneNumber", { length: 20 }).notNull(),
  currentNodeId: varchar("currentNodeId", { length: 100 }),
  sessionData: longtext("sessionData"), // Datos de la sesión - JSON serializado
  status: mysqlEnum("status", ["active", "completed", "abandoned"]).default("active").notNull(),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  lastActivityAt: timestamp("lastActivityAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
}, (table) => ({
  flowIdIdx: index("idx_flowId").on(table.flowId),
  phoneIdx: index("idx_phone_sessions").on(table.contactPhoneNumber),
  statusIdx: index("idx_status_sessions").on(table.status),
}));

export type ChatbotSession = typeof chatbotSessions.$inferSelect;
export type InsertChatbotSession = typeof chatbotSessions.$inferInsert;

/**
 * Media Files - Almacenamiento de referencias a archivos multimedia
 */
export const mediaFiles = mysqlTable("media_files", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(), // Ruta en S3
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(), // URL pública
  fileType: mysqlEnum("fileType", ["image", "video", "document", "audio", "other"]).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"), // Tamaño en bytes
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_media").on(table.userId),
}));

export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertMediaFile = typeof mediaFiles.$inferInsert;

/**
 * Messages - Registro de mensajes enviados/recibidos
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  instanceId: int("instanceId").notNull(),
  fromNumber: varchar("fromNumber", { length: 20 }).notNull(),
  toNumber: varchar("toNumber", { length: 20 }).notNull(),
  content: longtext("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "image", "video", "document", "audio", "contact", "location"]).default("text").notNull(),
  direction: mysqlEnum("direction", ["incoming", "outgoing"]).notNull(),
  status: mysqlEnum("status", ["pending", "sent", "delivered", "read", "failed"]).default("pending").notNull(),
  mediaFileId: int("mediaFileId"),
  campaignId: int("campaignId"),
  whatsappMessageId: varchar("whatsappMessageId", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  instanceIdIdx: index("idx_instanceId_messages").on(table.instanceId),
  fromNumberIdx: index("idx_fromNumber").on(table.fromNumber),
  toNumberIdx: index("idx_toNumber").on(table.toNumber),
  statusIdx: index("idx_status_messages").on(table.status),
  directionIdx: index("idx_direction").on(table.direction),
}));

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * API Tokens - Tokens para acceso a la API REST
 */
export const apiTokens = mysqlTable("api_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  lastUsedAt: timestamp("lastUsedAt"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_tokens").on(table.userId),
  tokenIdx: uniqueIndex("idx_token").on(table.token),
}));

export type ApiToken = typeof apiTokens.$inferSelect;
export type InsertApiToken = typeof apiTokens.$inferInsert;

/**
 * Webhooks - Configuración de webhooks para eventos
 */
export const webhooks = mysqlTable("webhooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  events: json("events").$type<string[]>(), // Eventos a los que suscribirse
  isActive: boolean("isActive").default(true),
  secret: varchar("secret", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_webhooks").on(table.userId),
}));

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = typeof webhooks.$inferInsert;

/**
 * Webhook Logs - Registro de envíos de webhooks
 */
export const webhookLogs = mysqlTable("webhook_logs", {
  id: int("id").autoincrement().primaryKey(),
  webhookId: int("webhookId").notNull(),
  event: varchar("event", { length: 100 }).notNull(),
  payload: longtext("payload"), // JSON serializado
  statusCode: int("statusCode"),
  response: longtext("response"),
  retryCount: int("retryCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  webhookIdIdx: index("idx_webhookId").on(table.webhookId),
}));

export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = typeof webhookLogs.$inferInsert;

/**
 * Analytics - Estadísticas y métricas
 */
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  instanceId: int("instanceId"),
  date: timestamp("date").notNull(),
  messagesSent: int("messagesSent").default(0),
  messagesReceived: int("messagesReceived").default(0),
  campaignsSent: int("campaignsSent").default(0),
  campaignsFailed: int("campaignsFailed").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_userId_analytics").on(table.userId),
  dateIdx: index("idx_date_analytics").on(table.date),
}));

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

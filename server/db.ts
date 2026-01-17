import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  whatsappInstances,
  contacts,
  campaigns,
  messageTemplates,
  autoResponses,
  chatbotFlows,
  messages,
  apiTokens,
  webhooks,
  analytics,
  contactGroups,
  campaignRecipients
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// WhatsApp Instances
export async function createWhatsappInstance(data: typeof whatsappInstances.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(whatsappInstances).values(data);
  return result;
}

export async function getWhatsappInstancesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(whatsappInstances).where(eq(whatsappInstances.userId, userId));
}

export async function getWhatsappInstanceById(instanceId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(whatsappInstances).where(eq(whatsappInstances.id, instanceId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateWhatsappInstance(instanceId: number, data: Partial<typeof whatsappInstances.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(whatsappInstances).set(data).where(eq(whatsappInstances.id, instanceId));
}

// Contacts
export async function createContact(data: typeof contacts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(contacts).values(data);
  return result;
}

export async function getContactsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(contacts).where(eq(contacts.userId, userId));
}

export async function getContactById(contactId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(contacts).where(eq(contacts.id, contactId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// Campaigns
export async function createCampaign(data: typeof campaigns.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(campaigns).values(data);
  return result;
}

export async function getCampaignsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(campaigns).where(eq(campaigns.userId, userId));
}

export async function getCampaignById(campaignId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(campaigns).where(eq(campaigns.id, campaignId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateCampaign(campaignId: number, data: Partial<typeof campaigns.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(campaigns).set(data).where(eq(campaigns.id, campaignId));
}

// Message Templates
export async function createMessageTemplate(data: typeof messageTemplates.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(messageTemplates).values(data);
  return result;
}

export async function getMessageTemplatesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(messageTemplates).where(eq(messageTemplates.userId, userId));
}

// Auto Responses
export async function createAutoResponse(data: typeof autoResponses.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(autoResponses).values(data);
  return result;
}

export async function getAutoResponsesByInstanceId(instanceId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(autoResponses).where(eq(autoResponses.instanceId, instanceId));
}

// Chatbot Flows
export async function createChatbotFlow(data: typeof chatbotFlows.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(chatbotFlows).values(data);
  return result;
}

export async function getChatbotFlowsByInstanceId(instanceId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(chatbotFlows).where(eq(chatbotFlows.instanceId, instanceId));
}

// Messages
export async function createMessage(data: typeof messages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(messages).values(data);
  return result;
}

export async function getMessagesByInstanceId(instanceId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(messages)
    .where(eq(messages.instanceId, instanceId))
    .orderBy((t) => t.createdAt)
    .limit(limit);
}

// API Tokens
export async function createApiToken(data: typeof apiTokens.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(apiTokens).values(data);
  return result;
}

export async function getApiTokenByToken(token: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(apiTokens).where(eq(apiTokens.token, token)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// Webhooks
export async function createWebhook(data: typeof webhooks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(webhooks).values(data);
  return result;
}

export async function getWebhooksByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(webhooks).where(eq(webhooks.userId, userId));
}

// Analytics
export async function getAnalyticsByUserAndDate(userId: number, date: Date) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(analytics)
    .where(and(
      eq(analytics.userId, userId),
      eq(analytics.date, date)
    ))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateAnalytics(data: typeof analytics.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getAnalyticsByUserAndDate(data.userId, data.date as Date);
  
  if (existing) {
    return await db.update(analytics)
      .set(data)
      .where(eq(analytics.id, existing.id));
  } else {
    return await db.insert(analytics).values(data);
  }
}

// Contact Groups
export async function createContactGroup(data: typeof contactGroups.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(contactGroups).values(data);
  return result;
}

export async function getContactGroupsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(contactGroups).where(eq(contactGroups.userId, userId));
}

// Campaign Recipients
export async function createCampaignRecipient(data: typeof campaignRecipients.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(campaignRecipients).values(data);
  return result;
}

export async function getCampaignRecipientsByCampaignId(campaignId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(campaignRecipients).where(eq(campaignRecipients.campaignId, campaignId));
}

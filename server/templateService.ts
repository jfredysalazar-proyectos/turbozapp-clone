/**
 * Tipos para el sistema de plantillas
 */

export type TemplateType = 'text' | 'media' | 'interactive';
export type MediaType = 'image' | 'video' | 'document' | 'audio';

export interface Template {
  id: number;
  userId: number;
  name: string;
  description?: string;
  type: TemplateType;
  content: string;
  variables: string[]; // Lista de variables usadas en la plantilla
  mediaUrl?: string;
  mediaType?: MediaType;
  category?: string;
  tags?: string[];
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplatePreview {
  originalContent: string;
  previewContent: string;
  variables: Array<{
    name: string;
    value: string;
  }>;
}

/**
 * Extraer variables de una plantilla
 * Variables se definen como {{variableName}}
 */
export function extractVariables(content: string): string[] {
  const regex = /\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g;
  const variables = new Set<string>();
  let match;

  while ((match = regex.exec(content)) !== null) {
    variables.add(match[1]);
  }

  return Array.from(variables);
}

/**
 * Validar una plantilla
 */
export function validateTemplate(template: Partial<Template>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!template.name || template.name.trim().length === 0) {
    errors.push('Template name is required');
  }

  if (template.name && template.name.length > 255) {
    errors.push('Template name must be less than 255 characters');
  }

  if (!template.content || template.content.trim().length === 0) {
    errors.push('Template content is required');
  }

  if (template.content && template.content.length > 4096) {
    errors.push('Template content must be less than 4096 characters');
  }

  if (!template.type || !['text', 'media', 'interactive'].includes(template.type)) {
    errors.push('Template type must be text, media, or interactive');
  }

  if (template.type === 'media' && !template.mediaUrl) {
    errors.push('Media URL is required for media templates');
  }

  if (template.type === 'media' && !template.mediaType) {
    errors.push('Media type is required for media templates');
  }

  if (template.description && template.description.length > 1000) {
    errors.push('Template description must be less than 1000 characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Reemplazar variables en una plantilla
 */
export function replaceTemplateVariables(
  content: string,
  variables: Record<string, string>
): string {
  let result = content;

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regex, value);
  }

  return result;
}

/**
 * Generar vista previa de una plantilla
 */
export function generateTemplatePreview(
  content: string,
  sampleData?: Record<string, string>
): TemplatePreview {
  const variables = extractVariables(content);

  // Generar datos de ejemplo si no se proporcionan
  const defaultSampleData: Record<string, string> = {};
  for (const variable of variables) {
    defaultSampleData[variable] = `[${variable}]`;
  }

  const mergedData = { ...defaultSampleData, ...sampleData };
  const previewContent = replaceTemplateVariables(content, mergedData);

  return {
    originalContent: content,
    previewContent,
    variables: variables.map(v => ({
      name: v,
      value: mergedData[v] || `[${v}]`,
    })),
  };
}

/**
 * Validar que todas las variables requeridas están presentes
 */
export function validateVariablesProvided(
  content: string,
  providedVariables: Record<string, string>
): { valid: boolean; missingVariables: string[] } {
  const requiredVariables = extractVariables(content);
  const missingVariables = requiredVariables.filter(v => !providedVariables[v]);

  return {
    valid: missingVariables.length === 0,
    missingVariables,
  };
}

/**
 * Crear categorías sugeridas basadas en el contenido
 */
export function suggestCategories(content: string): string[] {
  const categories: string[] = [];

  if (content.toLowerCase().includes('bienvenid')) {
    categories.push('Welcome');
  }

  if (content.toLowerCase().includes('gracias') || content.toLowerCase().includes('thank')) {
    categories.push('Thank You');
  }

  if (content.toLowerCase().includes('descuent') || content.toLowerCase().includes('ofert')) {
    categories.push('Promotion');
  }

  if (content.toLowerCase().includes('confirmar') || content.toLowerCase().includes('confirm')) {
    categories.push('Confirmation');
  }

  if (content.toLowerCase().includes('problema') || content.toLowerCase().includes('issue')) {
    categories.push('Support');
  }

  if (content.toLowerCase().includes('recordatorio') || content.toLowerCase().includes('reminder')) {
    categories.push('Reminder');
  }

  return categories.length > 0 ? categories : ['General'];
}

/**
 * Formatear plantilla para WhatsApp
 * Convierte formato de plantilla a formato compatible con WhatsApp
 */
export function formatForWhatsApp(content: string): string {
  // Reemplazar saltos de línea
  let formatted = content.replace(/\n/g, '\n');

  // Agregar emojis si es necesario
  // (Este es un ejemplo básico, puede expandirse)

  return formatted;
}

/**
 * Calcular estadísticas de una plantilla
 */
export function calculateTemplateStats(template: Template): {
  variableCount: number;
  characterCount: number;
  estimatedReadTime: number; // en segundos
} {
  const variables = extractVariables(template.content);

  return {
    variableCount: variables.length,
    characterCount: template.content.length,
    estimatedReadTime: Math.ceil(template.content.length / 150), // Aproximadamente 150 caracteres por segundo
  };
}

/**
 * Agrupar plantillas por categoría
 */
export function groupTemplatesByCategory(templates: Template[]): Record<string, Template[]> {
  const grouped: Record<string, Template[]> = {};

  for (const template of templates) {
    const category = template.category || 'Uncategorized';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(template);
  }

  return grouped;
}

/**
 * Buscar plantillas por término
 */
export function searchTemplates(templates: Template[], searchTerm: string): Template[] {
  const term = searchTerm.toLowerCase();

  return templates.filter(
    t =>
      t.name.toLowerCase().includes(term) ||
      t.description?.toLowerCase().includes(term) ||
      t.content.toLowerCase().includes(term) ||
      t.tags?.some(tag => tag.toLowerCase().includes(term))
  );
}

/**
 * Crear plantilla por defecto
 */
export function createDefaultTemplate(type: TemplateType = 'text'): Partial<Template> {
  const templates: Record<TemplateType, Partial<Template>> = {
    text: {
      name: 'New Text Template',
      type: 'text',
      content: 'Hello {{name}}, welcome!',
      description: 'A simple text template',
    },
    media: {
      name: 'New Media Template',
      type: 'media',
      content: 'Check out this {{mediaType}}: {{mediaTitle}}',
      mediaType: 'image',
      description: 'A template with media',
    },
    interactive: {
      name: 'New Interactive Template',
      type: 'interactive',
      content: 'Hi {{name}}, please choose an option:\n1. Option A\n2. Option B',
      description: 'An interactive template with options',
    },
  };

  return templates[type] || templates.text;
}

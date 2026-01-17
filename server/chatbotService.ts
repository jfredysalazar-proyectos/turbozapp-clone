/**
 * Tipos para el sistema de chatbot
 */

export type NodeType = 'start' | 'message' | 'condition' | 'action' | 'end';
export type ConditionOperator = 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
export type ActionType = 'sendMessage' | 'sendMedia' | 'transferToAgent' | 'callWebhook' | 'saveVariable';

export interface ChatbotNode {
  id: string;
  type: NodeType;
  label: string;
  data: Record<string, unknown>;
  position: { x: number; y: number };
  connections: string[]; // IDs de nodos conectados
}

export interface ChatbotEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: {
    operator: ConditionOperator;
    value: string;
  };
}

export interface ChatbotFlow {
  id: number;
  userId: number;
  instanceId: number;
  name: string;
  description?: string;
  nodes: ChatbotNode[];
  edges: ChatbotEdge[];
  variables: Record<string, string>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatbotSession {
  sessionId: string;
  userId: number;
  instanceId: number;
  flowId: number;
  currentNodeId: string;
  variables: Record<string, string>;
  messageHistory: Array<{
    role: 'user' | 'bot';
    content: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Validar un flujo de chatbot
 */
export function validateChatbotFlow(flow: Partial<ChatbotFlow>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!flow.name || flow.name.trim().length === 0) {
    errors.push('Flow name is required');
  }

  if (!flow.nodes || flow.nodes.length === 0) {
    errors.push('Flow must have at least one node');
  }

  // Validar que hay un nodo de inicio
  const hasStartNode = flow.nodes?.some(n => n.type === 'start');
  if (!hasStartNode) {
    errors.push('Flow must have a start node');
  }

  // Validar que hay un nodo final
  const hasEndNode = flow.nodes?.some(n => n.type === 'end');
  if (!hasEndNode) {
    errors.push('Flow must have an end node');
  }

  // Validar que todos los edges hacen referencia a nodos existentes
  const nodeIds = new Set(flow.nodes?.map(n => n.id) || []);
  for (const edge of flow.edges || []) {
    if (!nodeIds.has(edge.source)) {
      errors.push(`Edge references non-existent source node: ${edge.source}`);
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Edge references non-existent target node: ${edge.target}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Evaluar una condición
 */
export function evaluateCondition(
  operator: ConditionOperator,
  userInput: string,
  conditionValue: string
): boolean {
  const input = userInput.toLowerCase().trim();
  const value = conditionValue.toLowerCase().trim();

  switch (operator) {
    case 'equals':
      return input === value;
    case 'contains':
      return input.includes(value);
    case 'startsWith':
      return input.startsWith(value);
    case 'endsWith':
      return input.endsWith(value);
    case 'greaterThan':
      return parseFloat(input) > parseFloat(value);
    case 'lessThan':
      return parseFloat(input) < parseFloat(value);
    default:
      return false;
  }
}

/**
 * Encontrar el siguiente nodo basado en la entrada del usuario
 */
export function findNextNode(
  currentNode: ChatbotNode,
  userInput: string,
  edges: ChatbotEdge[]
): string | null {
  // Obtener edges que salen del nodo actual
  const outgoingEdges = edges.filter(e => e.source === currentNode.id);

  if (outgoingEdges.length === 0) {
    return null;
  }

  // Si el nodo actual es una condición, evaluar las condiciones
  if (currentNode.type === 'condition') {
    for (const edge of outgoingEdges) {
      if (edge.condition) {
        const isMatch = evaluateCondition(
          edge.condition.operator,
          userInput,
          edge.condition.value
        );
        if (isMatch) {
          return edge.target;
        }
      }
    }
    // Si ninguna condición coincide, usar el edge por defecto (sin condición)
    const defaultEdge = outgoingEdges.find(e => !e.condition);
    return defaultEdge?.target || null;
  }

  // Para otros tipos de nodos, simplemente ir al siguiente
  return outgoingEdges[0]?.target || null;
}

/**
 * Reemplazar variables en un mensaje
 */
export function replaceVariablesInMessage(
  message: string,
  variables: Record<string, string>
): string {
  let result = message;

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    result = result.replace(regex, value);
  }

  return result;
}

/**
 * Procesar un mensaje en el contexto de un flujo de chatbot
 */
export function processUserMessage(
  session: ChatbotSession,
  flow: ChatbotFlow,
  userMessage: string
): {
  nextNodeId: string | null;
  botResponse: string;
  variables: Record<string, string>;
} {
  // Encontrar el nodo actual
  const currentNode = flow.nodes.find(n => n.id === session.currentNodeId);
  if (!currentNode) {
    return {
      nextNodeId: null,
      botResponse: 'Error: Current node not found',
      variables: session.variables,
    };
  }

  // Encontrar el siguiente nodo
  const nextNodeId = findNextNode(currentNode, userMessage, flow.edges);
  if (!nextNodeId) {
    return {
      nextNodeId: null,
      botResponse: 'Conversation ended',
      variables: session.variables,
    };
  }

  // Obtener el siguiente nodo
  const nextNode = flow.nodes.find(n => n.id === nextNodeId);
  if (!nextNode) {
    return {
      nextNodeId: null,
      botResponse: 'Error: Next node not found',
      variables: session.variables,
    };
  }

  // Procesar el siguiente nodo
  let botResponse = '';
  let updatedVariables = { ...session.variables };

  if (nextNode.type === 'message') {
    const messageContent = nextNode.data.content as string;
    botResponse = replaceVariablesInMessage(messageContent, updatedVariables);
  } else if (nextNode.type === 'action') {
    const actionType = nextNode.data.actionType as ActionType;
    if (actionType === 'saveVariable') {
      const variableName = nextNode.data.variableName as string;
      updatedVariables[variableName] = userMessage;
      botResponse = nextNode.data.confirmMessage as string || 'Variable saved';
    }
  }

  return {
    nextNodeId,
    botResponse,
    variables: updatedVariables,
  };
}

/**
 * Crear un nodo por defecto
 */
export function createDefaultNode(type: NodeType, id: string, label: string): ChatbotNode {
  const nodeDefaults: Record<NodeType, Record<string, unknown>> = {
    start: { content: 'Start' },
    message: { content: 'Hello! How can I help you?' },
    condition: { operator: 'contains', value: '' },
    action: { actionType: 'sendMessage', content: '' },
    end: { content: 'Thank you for chatting with us!' },
  };

  return {
    id,
    type,
    label,
    data: nodeDefaults[type] || {},
    position: { x: 0, y: 0 },
    connections: [],
  };
}

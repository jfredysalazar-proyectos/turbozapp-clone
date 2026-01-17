import { describe, it, expect } from 'vitest';
import {
  validateChatbotFlow,
  evaluateCondition,
  findNextNode,
  replaceVariablesInMessage,
  createDefaultNode,
} from './chatbotService';
import type { ChatbotNode, ChatbotEdge } from './chatbotService';

describe('chatbotService', () => {
  describe('validateChatbotFlow', () => {
    it('should validate a valid flow', () => {
      const startNode = createDefaultNode('start', 'start-1', 'Start');
      const endNode = createDefaultNode('end', 'end-1', 'End');

      const result = validateChatbotFlow({
        name: 'Test Flow',
        nodes: [startNode, endNode],
        edges: [
          {
            id: 'edge-1',
            source: 'start-1',
            target: 'end-1',
          },
        ],
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject flow without name', () => {
      const result = validateChatbotFlow({
        name: '',
        nodes: [],
        edges: [],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Flow name is required');
    });

    it('should reject flow without nodes', () => {
      const result = validateChatbotFlow({
        name: 'Test',
        nodes: [],
        edges: [],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Flow must have at least one node');
    });

    it('should reject flow without start node', () => {
      const endNode = createDefaultNode('end', 'end-1', 'End');

      const result = validateChatbotFlow({
        name: 'Test',
        nodes: [endNode],
        edges: [],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Flow must have a start node');
    });

    it('should reject flow with invalid edge references', () => {
      const startNode = createDefaultNode('start', 'start-1', 'Start');
      const endNode = createDefaultNode('end', 'end-1', 'End');

      const result = validateChatbotFlow({
        name: 'Test',
        nodes: [startNode, endNode],
        edges: [
          {
            id: 'edge-1',
            source: 'start-1',
            target: 'non-existent',
          },
        ],
      });

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('non-existent'))).toBe(true);
    });
  });

  describe('evaluateCondition', () => {
    it('should evaluate equals condition', () => {
      expect(evaluateCondition('equals', 'hello', 'hello')).toBe(true);
      expect(evaluateCondition('equals', 'hello', 'world')).toBe(false);
    });

    it('should evaluate contains condition', () => {
      expect(evaluateCondition('contains', 'hello world', 'world')).toBe(true);
      expect(evaluateCondition('contains', 'hello world', 'foo')).toBe(false);
    });

    it('should evaluate startsWith condition', () => {
      expect(evaluateCondition('startsWith', 'hello world', 'hello')).toBe(true);
      expect(evaluateCondition('startsWith', 'hello world', 'world')).toBe(false);
    });

    it('should evaluate endsWith condition', () => {
      expect(evaluateCondition('endsWith', 'hello world', 'world')).toBe(true);
      expect(evaluateCondition('endsWith', 'hello world', 'hello')).toBe(false);
    });

    it('should evaluate greaterThan condition', () => {
      expect(evaluateCondition('greaterThan', '10', '5')).toBe(true);
      expect(evaluateCondition('greaterThan', '5', '10')).toBe(false);
    });

    it('should evaluate lessThan condition', () => {
      expect(evaluateCondition('lessThan', '5', '10')).toBe(true);
      expect(evaluateCondition('lessThan', '10', '5')).toBe(false);
    });
  });

  describe('findNextNode', () => {
    it('should find next node for message type', () => {
      const messageNode: ChatbotNode = {
        id: 'msg-1',
        type: 'message',
        label: 'Message',
        data: { content: 'Hello' },
        position: { x: 0, y: 0 },
        connections: [],
      };

      const edges: ChatbotEdge[] = [
        {
          id: 'edge-1',
          source: 'msg-1',
          target: 'end-1',
        },
      ];

      const nextId = findNextNode(messageNode, 'any input', edges);
      expect(nextId).toBe('end-1');
    });

    it('should evaluate condition for condition type node', () => {
      const conditionNode: ChatbotNode = {
        id: 'cond-1',
        type: 'condition',
        label: 'Condition',
        data: {},
        position: { x: 0, y: 0 },
        connections: [],
      };

      const edges: ChatbotEdge[] = [
        {
          id: 'edge-1',
          source: 'cond-1',
          target: 'yes-node',
          condition: {
            operator: 'equals',
            value: 'yes',
          },
        },
        {
          id: 'edge-2',
          source: 'cond-1',
          target: 'no-node',
        },
      ];

      const nextIdYes = findNextNode(conditionNode, 'yes', edges);
      expect(nextIdYes).toBe('yes-node');

      const nextIdNo = findNextNode(conditionNode, 'no', edges);
      expect(nextIdNo).toBe('no-node');
    });

    it('should return null if no outgoing edges', () => {
      const node: ChatbotNode = {
        id: 'node-1',
        type: 'message',
        label: 'Message',
        data: {},
        position: { x: 0, y: 0 },
        connections: [],
      };

      const nextId = findNextNode(node, 'input', []);
      expect(nextId).toBeNull();
    });
  });

  describe('replaceVariablesInMessage', () => {
    it('should replace variables in message', () => {
      const message = 'Hello {{name}}, your phone is {{phone}}';
      const variables = { name: 'John', phone: '+1234567890' };
      const result = replaceVariablesInMessage(message, variables);
      expect(result).toBe('Hello John, your phone is +1234567890');
    });

    it('should handle multiple occurrences of same variable', () => {
      const message = '{{greeting}} {{name}}, welcome {{name}}!';
      const variables = { greeting: 'Hi', name: 'Alice' };
      const result = replaceVariablesInMessage(message, variables);
      expect(result).toBe('Hi Alice, welcome Alice!');
    });

    it('should leave unreplaced variables as-is', () => {
      const message = 'Hello {{name}}, your age is {{age}}';
      const variables = { name: 'Bob' };
      const result = replaceVariablesInMessage(message, variables);
      expect(result).toBe('Hello Bob, your age is {{age}}');
    });
  });

  describe('createDefaultNode', () => {
    it('should create a start node', () => {
      const node = createDefaultNode('start', 'start-1', 'Start');
      expect(node.id).toBe('start-1');
      expect(node.type).toBe('start');
      expect(node.label).toBe('Start');
    });

    it('should create a message node', () => {
      const node = createDefaultNode('message', 'msg-1', 'Message');
      expect(node.type).toBe('message');
      expect(node.data.content).toBeDefined();
    });

    it('should create an end node', () => {
      const node = createDefaultNode('end', 'end-1', 'End');
      expect(node.type).toBe('end');
    });
  });
});

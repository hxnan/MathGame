import { Operator, GameSettings, ExpressionPart } from '../types';

interface GenerationResult {
  parts: ExpressionPart[];
  result: number;
}

// Helper to evaluate a simple binary operation
const applyOp = (a: number, b: number, op: Operator): number | null => {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': 
      if (b === 0) return null;
      if (a % b !== 0) return null; // Enforce integer division
      return a / b;
  }
  return null;
};

// Helper to get random operator
const getRandomOp = (ops: Operator[]) => ops[Math.floor(Math.random() * ops.length)];

// Helper to get random number
const getRandomNum = (max: number) => Math.floor(Math.random() * max) + 1;

// Recursive generator for expression tree
// We generate a "Tree" and then flatten it to parts
// Node = { val: number } | { op: Operator, left: Node, right: Node }

type Node = 
  | { type: 'num', val: number } 
  | { type: 'op', op: Operator, left: Node, right: Node, hasParens?: boolean };

const evaluateTree = (node: Node): number | null => {
  if (node.type === 'num') return node.val;
  const leftVal = evaluateTree(node.left);
  const rightVal = evaluateTree(node.right);
  if (leftVal === null || rightVal === null) return null;
  return applyOp(leftVal, rightVal, node.op);
};

const treeToParts = (node: Node): ExpressionPart[] => {
  if (node.type === 'num') {
    return [{ id: Math.random().toString(36).substr(2, 9), type: 'number', value: node.val }];
  }
  
  const leftParts = treeToParts(node.left);
  const rightParts = treeToParts(node.right);
  const opPart: ExpressionPart = { id: Math.random().toString(36), type: 'operator', value: node.op };
  
  if (node.hasParens) {
    const open: ExpressionPart = { id: Math.random().toString(), type: 'paren_open', value: '(' };
    const close: ExpressionPart = { id: Math.random().toString(), type: 'paren_close', value: ')' };
    return [open, ...leftParts, opPart, ...rightParts, close];
  }
  
  return [...leftParts, opPart, ...rightParts];
};

const generateTree = (depth: number, settings: GameSettings): Node => {
  if (depth === 0) {
    // Generate simple number, try to keep it reasonable relative to maxNumber
    // For deeper trees, we want smaller leaves so the sum doesn't explode
    const scale = Math.max(1, settings.operandCount - 1);
    return { type: 'num', val: getRandomNum(Math.ceil(settings.maxNumber / scale)) };
  }

  // Split depth (budget of operands)
  // For operandCount 3 (depth 2 operations approx?), this logic is slightly fuzzy.
  // Let's use "remaining operands" approach instead of depth.
  return { type: 'num', val: 1 }; // Placeholder, logic below uses count
};

// Actual generation function using operand budget
const generateValidTree = (count: number, settings: GameSettings): Node => {
  if (count === 1) {
    // Determine a rough max value for leaves based on desired difficulty
    // If we have many operands, individual numbers should be smaller
    const limit = Math.max(2, Math.floor(settings.maxNumber / (settings.operandCount * 0.5)));
    return { type: 'num', val: getRandomNum(limit) };
  }

  // Split operands into Left and Right tree
  // e.g. if count 4, can split 1-3, 2-2, 3-1
  const leftCount = Math.floor(Math.random() * (count - 1)) + 1;
  const rightCount = count - leftCount;

  const left = generateValidTree(leftCount, settings);
  const right = generateValidTree(rightCount, settings);
  const op = getRandomOp(settings.operators);

  // Randomly decide to wrap in parens if enabled
  // We only *need* parens if the child operation has lower precedence, 
  // but for a kids game, sometimes explicit parens are just added for structure.
  // To keep it simple: if enabled, 20% chance to wrap any operation that isn't root
  let hasParens = false;
  if (settings.allowParentheses) {
     // A simplified heuristic: Wrap if it's a compound node
     hasParens = Math.random() < 0.3; 
  }

  return { type: 'op', op, left, right, hasParens };
};

export const generateProblem = (settings: GameSettings): GenerationResult => {
  const MAX_RETRIES = 50;

  for (let i = 0; i < MAX_RETRIES; i++) {
    const tree = generateValidTree(settings.operandCount, settings);
    
    // Root node usually doesn't need parens unless we want `(2+3)` which is redundant
    if (tree.type === 'op') tree.hasParens = false; 

    const result = evaluateTree(tree);

    // Validate result
    if (
        result !== null && 
        Number.isInteger(result) && 
        result > 0 && 
        result <= settings.maxNumber * 1.5 // Allow result to be slightly larger than maxNumber input
    ) {
      return {
        parts: treeToParts(tree),
        result
      };
    }
  }

  // Fallback if random gen fails (should be rare)
  return {
    parts: [
      { id: '1', type: 'number', value: 1 },
      { id: '2', type: 'operator', value: '+' },
      { id: '3', type: 'number', value: 1 }
    ],
    result: 2
  };
};
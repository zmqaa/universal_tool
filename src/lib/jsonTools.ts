export interface JsonStats {
  rootType: string;
  nodeCount: number;
  keyCount: number;
  arrayCount: number;
  objectCount: number;
  maxDepth: number;
  charCount: number;
}

export interface JsonAnalysis {
  isEmpty: boolean;
  isValid: boolean;
  value: unknown;
  formatted: string;
  minified: string;
  stats: JsonStats | null;
  error: string | null;
}

function detectRootType(value: unknown): string {
  if (Array.isArray(value)) {
    return "array";
  }

  if (value === null) {
    return "null";
  }

  return typeof value;
}

function walk(value: unknown, depth: number, stats: Omit<JsonStats, "rootType" | "charCount">) {
  stats.nodeCount += 1;
  stats.maxDepth = Math.max(stats.maxDepth, depth);

  if (Array.isArray(value)) {
    stats.arrayCount += 1;
    value.forEach((item) => walk(item, depth + 1, stats));
    return;
  }

  if (typeof value === "object" && value !== null) {
    stats.objectCount += 1;
    Object.entries(value as Record<string, unknown>).forEach(([key, child]) => {
      stats.keyCount += 1;
      walk(child, depth + 1, stats);
    });
  }
}

export function analyzeJsonText(source: string): JsonAnalysis {
  const trimmed = source.trim();

  if (trimmed.length === 0) {
    return {
      isEmpty: true,
      isValid: false,
      value: null,
      formatted: "",
      minified: "",
      stats: null,
      error: null,
    };
  }

  try {
    const value = JSON.parse(source) as unknown;
    const formatted = JSON.stringify(value, null, 2);
    const minified = JSON.stringify(value);
    const counters = {
      nodeCount: 0,
      keyCount: 0,
      arrayCount: 0,
      objectCount: 0,
      maxDepth: 0,
    };

    walk(value, 0, counters);

    return {
      isEmpty: false,
      isValid: true,
      value,
      formatted,
      minified,
      stats: {
        rootType: detectRootType(value),
        charCount: source.length,
        ...counters,
      },
      error: null,
    };
  } catch (error) {
    return {
      isEmpty: false,
      isValid: false,
      value: null,
      formatted: "",
      minified: "",
      stats: null,
      error: error instanceof Error ? error.message : "JSON 解析失败。",
    };
  }
}

export function previewJsonValue(value: unknown): string {
  if (typeof value === "string") {
    const shortened = value.length > 60 ? `${value.slice(0, 57)}...` : value;
    return `"${shortened}"`;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return `[${value.length}]`;
  }

  if (typeof value === "object") {
    return `{${Object.keys(value as Record<string, unknown>).length}}`;
  }

  return String(value);
}

export function valueTypeLabel(value: unknown): string {
  if (value === null) {
    return "null";
  }

  if (typeof value === "string") {
    return "string";
  }

  if (typeof value === "number") {
    return "number";
  }

  if (typeof value === "boolean") {
    return "boolean";
  }

  return "default";
}
export type SqlKeywordCaseMode = "upper" | "lower";

export interface SqlKeywordCaseResult {
  output: string;
  lineCount: number;
  matchedKeywordCount: number;
  changedKeywordCount: number;
  protectedSegmentCount: number;
}

const SQL_KEYWORDS = new Set([
  "add",
  "all",
  "alter",
  "analyze",
  "and",
  "any",
  "as",
  "asc",
  "backup",
  "begin",
  "between",
  "by",
  "call",
  "case",
  "check",
  "column",
  "commit",
  "constraint",
  "create",
  "cross",
  "database",
  "default",
  "delete",
  "desc",
  "distinct",
  "drop",
  "else",
  "end",
  "except",
  "exists",
  "fetch",
  "first",
  "for",
  "foreign",
  "from",
  "full",
  "grant",
  "group",
  "having",
  "if",
  "in",
  "index",
  "inner",
  "insert",
  "intersect",
  "into",
  "is",
  "join",
  "key",
  "lateral",
  "left",
  "like",
  "limit",
  "materialized",
  "merge",
  "not",
  "null",
  "offset",
  "on",
  "only",
  "or",
  "order",
  "outer",
  "over",
  "partition",
  "primary",
  "procedure",
  "qualify",
  "recursive",
  "references",
  "replace",
  "returning",
  "revoke",
  "right",
  "rollback",
  "rows",
  "select",
  "set",
  "table",
  "then",
  "top",
  "truncate",
  "union",
  "unique",
  "update",
  "using",
  "values",
  "view",
  "when",
  "where",
  "window",
  "with",
]);

function countLines(source: string): number {
  if (source.trim().length === 0) {
    return 0;
  }

  return source.replace(/\r\n?/g, "\n").split("\n").length;
}

function isWordStart(character: string | undefined): boolean {
  return character !== undefined && /[A-Za-z_]/.test(character);
}

function isWordPart(character: string | undefined): boolean {
  return character !== undefined && /[A-Za-z0-9_$]/.test(character);
}

function readQuotedSegment(source: string, startIndex: number, quote: string): string {
  let cursor = startIndex + 1;

  while (cursor < source.length) {
    if (source[cursor] === "\\" && cursor + 1 < source.length) {
      cursor += 2;
      continue;
    }

    if (source[cursor] === quote) {
      if (source[cursor + 1] === quote) {
        cursor += 2;
        continue;
      }

      cursor += 1;
      break;
    }

    cursor += 1;
  }

  return source.slice(startIndex, cursor);
}

function readBracketIdentifier(source: string, startIndex: number): string {
  let cursor = startIndex + 1;

  while (cursor < source.length) {
    if (source[cursor] === "]") {
      if (source[cursor + 1] === "]") {
        cursor += 2;
        continue;
      }

      cursor += 1;
      break;
    }

    cursor += 1;
  }

  return source.slice(startIndex, cursor);
}

function readLineComment(source: string, startIndex: number): string {
  let cursor = startIndex + 2;

  while (cursor < source.length && source[cursor] !== "\n") {
    cursor += 1;
  }

  return source.slice(startIndex, cursor);
}

function readBlockComment(source: string, startIndex: number): string {
  const closeIndex = source.indexOf("*/", startIndex + 2);

  if (closeIndex === -1) {
    return source.slice(startIndex);
  }

  return source.slice(startIndex, closeIndex + 2);
}

function readDollarQuotedSegment(source: string, startIndex: number): string | null {
  if (source[startIndex] !== "$") {
    return null;
  }

  let cursor = startIndex + 1;

  while (cursor < source.length && /[A-Za-z0-9_]/.test(source[cursor])) {
    cursor += 1;
  }

  if (source[cursor] !== "$") {
    return null;
  }

  const tag = source.slice(startIndex, cursor + 1);
  const closeIndex = source.indexOf(tag, cursor + 1);

  if (closeIndex === -1) {
    return source.slice(startIndex);
  }

  return source.slice(startIndex, closeIndex + tag.length);
}

export function normalizeSqlKeywordCase(
  source: string,
  mode: SqlKeywordCaseMode,
): SqlKeywordCaseResult {
  const output: string[] = [];
  let cursor = 0;
  let matchedKeywordCount = 0;
  let changedKeywordCount = 0;
  let protectedSegmentCount = 0;

  while (cursor < source.length) {
    const currentCharacter = source[cursor];

    if (currentCharacter === "'" || currentCharacter === '"' || currentCharacter === "`") {
      const segment = readQuotedSegment(source, cursor, currentCharacter);
      output.push(segment);
      cursor += segment.length;
      protectedSegmentCount += 1;
      continue;
    }

    if (currentCharacter === "[") {
      const segment = readBracketIdentifier(source, cursor);
      output.push(segment);
      cursor += segment.length;
      protectedSegmentCount += 1;
      continue;
    }

    if (currentCharacter === "-" && source[cursor + 1] === "-") {
      const segment = readLineComment(source, cursor);
      output.push(segment);
      cursor += segment.length;
      protectedSegmentCount += 1;
      continue;
    }

    if (currentCharacter === "/" && source[cursor + 1] === "*") {
      const segment = readBlockComment(source, cursor);
      output.push(segment);
      cursor += segment.length;
      protectedSegmentCount += 1;
      continue;
    }

    if (currentCharacter === "$") {
      const segment = readDollarQuotedSegment(source, cursor);

      if (segment) {
        output.push(segment);
        cursor += segment.length;
        protectedSegmentCount += 1;
        continue;
      }
    }

    if (isWordStart(currentCharacter)) {
      let wordEnd = cursor + 1;

      while (isWordPart(source[wordEnd])) {
        wordEnd += 1;
      }

      const token = source.slice(cursor, wordEnd);
      const normalizedToken = token.toLowerCase();

      if (SQL_KEYWORDS.has(normalizedToken)) {
        const replacement = mode === "upper" ? normalizedToken.toUpperCase() : normalizedToken;
        matchedKeywordCount += 1;

        if (token !== replacement) {
          changedKeywordCount += 1;
        }

        output.push(replacement);
      } else {
        output.push(token);
      }

      cursor = wordEnd;
      continue;
    }

    output.push(currentCharacter);
    cursor += 1;
  }

  return {
    output: output.join(""),
    lineCount: countLines(source),
    matchedKeywordCount,
    changedKeywordCount,
    protectedSegmentCount,
  };
}
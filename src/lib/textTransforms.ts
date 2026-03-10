export type OutputMode = "insert" | "inClause" | "quotedList" | "jsonArray";

export type ValueKind = "string" | "number";

export interface TransformOptions {
  outputMode: OutputMode;
  valueKind: ValueKind;
  tableName: string;
  columnName: string;
  dedupe: boolean;
  trimValues: boolean;
  ignoreBlankLines: boolean;
}

export interface TransformResult {
  output: string;
  rawCount: number;
  finalCount: number;
  uniqueCount: number;
  filteredCount: number;
  blankLineCount: number;
  duplicateCount: number;
  warnings: string[];
}

const numberPattern = /^-?(?:\d+|\d*\.\d+)$/;

function escapeSqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function toLiteral(value: string, valueKind: ValueKind): string {
  return valueKind === "number" ? value : escapeSqlString(value);
}

function normalizeLines(source: string, options: TransformOptions) {
  const rawLines = source.trim().length === 0 ? [] : source.replace(/\r\n?/g, "\n").split("\n");
  const processed = rawLines.map((line) =>
    options.trimValues ? line.trim() : line,
  );

  const withoutBlanks = options.ignoreBlankLines
    ? processed.filter((line) => line.length > 0)
    : processed;
  const blankLineCount = options.ignoreBlankLines
    ? processed.length - withoutBlanks.length
    : 0;

  if (!options.dedupe) {
    return {
      rawLines,
      lines: withoutBlanks,
      blankLineCount,
      duplicateCount: 0,
    };
  }

  const seen = new Set<string>();
  const uniqueLines = withoutBlanks.filter((line) => {
    if (seen.has(line)) {
      return false;
    }

    seen.add(line);
    return true;
  });

  return {
    rawLines,
    lines: uniqueLines,
    blankLineCount,
    duplicateCount: withoutBlanks.length - uniqueLines.length,
  };
}

export function buildTransformedOutput(
  source: string,
  options: TransformOptions,
): TransformResult {
  const { rawLines, lines, blankLineCount, duplicateCount } = normalizeLines(source, options);
  const warnings: string[] = [];
  const rawCount = rawLines.length;
  const finalCount = lines.length;
  const uniqueCount = new Set(lines).size;
  const filteredCount = blankLineCount + duplicateCount;

  if (rawCount === 0) {
    return {
      output: "",
      rawCount,
      finalCount,
      uniqueCount,
      filteredCount,
      blankLineCount,
      duplicateCount,
      warnings,
    };
  }

  if (options.valueKind === "number") {
    const invalidNumbers = lines.filter((line) => !numberPattern.test(line));

    if (invalidNumbers.length > 0) {
      return {
        output: "",
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings: [
          `发现 ${invalidNumbers.length} 行不是合法数字，数字模式下未生成结果。`,
        ],
      };
    }
  }

  const serializedValues = lines.map((line) => toLiteral(line, options.valueKind));
  const tableName = options.tableName.trim();
  const columnName = options.columnName.trim();

  if ((options.outputMode === "insert" || options.outputMode === "inClause") && !tableName) {
    warnings.push("当前模式建议填写表名。表名为空时不会生成 SQL。 ");
  }

  if ((options.outputMode === "insert" || options.outputMode === "inClause") && !columnName) {
    warnings.push("当前模式建议填写字段名。字段名为空时不会生成 SQL。 ");
  }

  if (warnings.length > 0) {
    return {
      output: "",
      rawCount,
      finalCount,
      uniqueCount,
      filteredCount,
      blankLineCount,
      duplicateCount,
      warnings,
    };
  }

  switch (options.outputMode) {
    case "insert":
      return {
        output: `INSERT INTO ${tableName} (${columnName})\nVALUES\n  ${serializedValues
          .map((value) => `(${value})`)
          .join(",\n  ")};`,
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings,
      };

    case "inClause":
      return {
        output: `WHERE ${columnName} IN (\n  ${serializedValues.join(",\n  ")}\n);`,
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings,
      };

    case "quotedList":
      return {
        output: serializedValues.join(",\n"),
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings,
      };

    case "jsonArray":
      return {
        output: JSON.stringify(lines, null, 2),
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings,
      };

    default:
      return {
        output: "",
        rawCount,
        finalCount,
        uniqueCount,
        filteredCount,
        blankLineCount,
        duplicateCount,
        warnings,
      };
  }
}
import { useEffect, useState } from "react";
import { previewJsonValue, valueTypeLabel } from "../lib/jsonTools";

interface JsonTreeProps {
  value: unknown;
  expandDepth: number;
  resetKey: number;
}

interface JsonNodeProps {
  label: string;
  value: unknown;
  depth: number;
  expandDepth: number;
  resetKey: number;
  isRoot?: boolean;
  isArrayItem?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExpandable(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (isRecord(value)) {
    return Object.keys(value).length > 0;
  }

  return false;
}

function getCollapsedSummary(value: unknown): string {
  if (Array.isArray(value)) {
    const preview = value.slice(0, 3).map(previewJsonValue).join(", ");
    return value.length > 3 ? `[${preview}, ...]` : `[${preview}]`;
  }

  if (isRecord(value)) {
    const keys = Object.keys(value);
    const preview = keys.slice(0, 3).join(", ");
    return keys.length > 3 ? `{ ${preview}, ... }` : `{ ${preview} }`;
  }

  return previewJsonValue(value);
}

function JsonNode({
  label,
  value,
  depth,
  expandDepth,
  resetKey,
  isRoot = false,
  isArrayItem = false,
}: JsonNodeProps) {
  const expandable = isExpandable(value);
  const defaultExpanded = depth < expandDepth;
  const [expanded, setExpanded] = useState(defaultExpanded);

  useEffect(() => {
    setExpanded(defaultExpanded);
  }, [defaultExpanded, resetKey]);

  const labelNode = isRoot ? (
    <span className="json-root">root</span>
  ) : (
    <span className="json-label">{isArrayItem ? `[${label}]` : `"${label}"`}</span>
  );

  if (!expandable) {
    return (
      <div className="json-node">
        <div className="json-line">
          <span className="json-spacer" aria-hidden="true" />
          {labelNode}
          <span className={`json-token token-${valueTypeLabel(value)}`}>
            {previewJsonValue(value)}
          </span>
        </div>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((item, index) => ({
        key: String(index),
        value: item,
        isArrayItem: true,
      }))
    : Object.entries(value as Record<string, unknown>).map(([key, child]) => ({
        key,
        value: child,
        isArrayItem: false,
      }));

  return (
    <div className="json-node">
      <div className="json-line">
        <button
          type="button"
          className="json-toggle"
          onClick={() => setExpanded((current) => !current)}
          aria-label={expanded ? "折叠节点" : "展开节点"}
        >
          {expanded ? "▾" : "▸"}
        </button>
        {labelNode}
        <span className="json-meta">
          {Array.isArray(value) ? `[${value.length}]` : `{${entries.length}}`}
        </span>
        {!expanded ? (
          <span className="json-collapsed">{getCollapsedSummary(value)}</span>
        ) : null}
      </div>

      {expanded ? (
        <div className="json-children">
          {entries.map((entry) => (
            <JsonNode
              key={`${label}-${entry.key}`}
              label={entry.key}
              value={entry.value}
              depth={depth + 1}
              expandDepth={expandDepth}
              resetKey={resetKey}
              isArrayItem={entry.isArrayItem}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function JsonTree({ value, expandDepth, resetKey }: JsonTreeProps) {
  return (
    <div className="json-tree">
      <JsonNode
        label="root"
        value={value}
        depth={0}
        expandDepth={expandDepth}
        resetKey={resetKey}
        isRoot
      />
    </div>
  );
}
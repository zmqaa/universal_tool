import { startTransition, useDeferredValue, useState } from "react";
import {
  buildTransformedOutput,
  type OutputMode,
  type ValueKind,
} from "../lib/textTransforms";

const SAMPLE_LINES = [
  "732291016",
  "743738317",
  "743257593",
  "742965506",
  "740184693",
  "740386976",
  "739313039",
  "739560166",
  "739105522",
  "738085666",
  "738024177",
  "737866014",
].join("\n");

const modeOptions: Array<{
  id: OutputMode;
  title: string;
  description: string;
}> = [
  {
    id: "insert",
    title: "INSERT 语句",
    description: "批量生成 VALUES 结构，适合插入单字段数据。",
  },
  {
    id: "inClause",
    title: "IN 子句",
    description: "生成 WHERE field IN (...)，适合回表或排查。",
  },
  {
    id: "quotedList",
    title: "引号列表",
    description: "生成逗号分隔的单引号列表，方便贴进代码或 SQL。",
  },
  {
    id: "jsonArray",
    title: "JSON 数组",
    description: "快速转成标准 JSON 数组，便于接口调试或脚本使用。",
  },
];

export function TextWorkbenchPage() {
  const [source, setSource] = useState("");
  const [outputMode, setOutputMode] = useState<OutputMode>("insert");
  const [valueKind, setValueKind] = useState<ValueKind>("string");
  const [tableName, setTableName] = useState("customer_seed");
  const [columnName, setColumnName] = useState("external_id");
  const [dedupe, setDedupe] = useState(true);
  const [trimValues, setTrimValues] = useState(true);
  const [ignoreBlankLines, setIgnoreBlankLines] = useState(true);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const deferredSource = useDeferredValue(source);
  const result = buildTransformedOutput(deferredSource, {
    outputMode,
    valueKind,
    tableName,
    columnName,
    dedupe,
    trimValues,
    ignoreBlankLines,
  });

  const needsSchema = outputMode === "insert" || outputMode === "inClause";

  async function handleCopy() {
    if (!result.output) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.output);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }

    window.setTimeout(() => setCopyState("idle"), 1600);
  }

  function loadSample() {
    startTransition(() => {
      setSource(SAMPLE_LINES);
      setValueKind("number");
      setOutputMode("insert");
      setTableName("customer_seed");
      setColumnName("external_id");
    });
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>批量文本工坊</h2>
          <p>
            把一行一个的文本直接加工成能复制就用的结果。对于上千条 ID、单号或手机号这类内容，效率提升会很明显。
          </p>
        </div>
        <div className="badge-row">
          <span className="badge">实时生成</span>
          <span className="badge">字符串转义</span>
          <span className="badge">去重与空行处理</span>
        </div>
      </section>

      <div className="split-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>输入与规则</h3>
              <p>
                粘贴原始文本后，选择输出模式、值类型以及去重规则，右侧会实时生成结果。
              </p>
            </div>
            <div className="action-row">
              <button type="button" className="button secondary" onClick={loadSample}>
                载入示例
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => setSource("")}
              >
                清空输入
              </button>
            </div>
          </div>

          <label className="field">
            <span>原始文本</span>
            <textarea
              className="text-area"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder="一行一个值，例如订单号、用户 ID、手机号、渠道码……"
            />
          </label>

          <div className="mode-grid">
            {modeOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={
                  option.id === outputMode ? "mode-card active" : "mode-card"
                }
                onClick={() => setOutputMode(option.id)}
              >
                <strong>{option.title}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>

          <div className="field-grid">
            <label className="field">
              <span>值类型</span>
              <select
                className="select-input"
                value={valueKind}
                onChange={(event) => setValueKind(event.target.value as ValueKind)}
              >
                <option value="string">字符串</option>
                <option value="number">数字</option>
              </select>
            </label>

            <label className="field">
              <span>字段名</span>
              <input
                className="text-input"
                value={columnName}
                onChange={(event) => setColumnName(event.target.value)}
                placeholder="external_id"
                disabled={!needsSchema}
              />
            </label>

            <label className="field">
              <span>表名</span>
              <input
                className="text-input"
                value={tableName}
                onChange={(event) => setTableName(event.target.value)}
                placeholder="customer_seed"
                disabled={!needsSchema}
              />
            </label>
          </div>

          <div className="toggle-grid">
            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={trimValues}
                onChange={(event) => setTrimValues(event.target.checked)}
              />
              <div>
                <strong>去首尾空格</strong>
                <span>清掉复制时多出来的空白字符。</span>
              </div>
            </label>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={ignoreBlankLines}
                onChange={(event) => setIgnoreBlankLines(event.target.checked)}
              />
              <div>
                <strong>忽略空行</strong>
                <span>适合从聊天记录或表格中直接粘贴。</span>
              </div>
            </label>

            <label className="toggle-chip">
              <input
                type="checkbox"
                checked={dedupe}
                onChange={(event) => setDedupe(event.target.checked)}
              />
              <div>
                <strong>自动去重</strong>
                <span>减少重复插入和重复排查。</span>
              </div>
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>生成结果</h3>
              <p>结果会随着输入实时更新，可以直接复制到 SQL、脚本或接口调试场景。</p>
            </div>
            <div className="action-row">
              <button
                type="button"
                className="button"
                onClick={handleCopy}
                disabled={!result.output}
              >
                {copyState === "copied"
                  ? "已复制"
                  : copyState === "error"
                    ? "复制失败"
                    : "复制结果"}
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <strong>{result.rawCount}</strong>
              <span>输入行数</span>
            </article>
            <article className="stat-card">
              <strong>{result.finalCount}</strong>
              <span>参与生成</span>
            </article>
            <article className="stat-card">
              <strong>{result.uniqueCount}</strong>
              <span>唯一值数量</span>
            </article>
            <article className="stat-card">
              <strong>{result.filteredCount}</strong>
              <span>过滤数量</span>
            </article>
          </div>

          <div className="helper-line muted">
            过滤数量 = 空行 {result.blankLineCount} + 重复项 {result.duplicateCount}
          </div>

          <div className="output-meta">
            <span className="muted">
              当前模式：{modeOptions.find((option) => option.id === outputMode)?.title}
            </span>
            <span className="muted">
              {valueKind === "number" ? "数字模式" : "字符串模式"}
            </span>
          </div>

          <textarea
            className="text-area readonly code-block"
            readOnly
            value={result.output}
            placeholder="这里会出现生成结果。"
          />

          {result.warnings.length > 0 ? (
            <div className="notice-list">
              {result.warnings.map((warning) => (
                <div key={warning} className="notice">
                  {warning}
                </div>
              ))}
            </div>
          ) : null}

          <div className="note-panel">
            “过滤数量”只受左侧两个开关影响：忽略空行和自动去重。关闭对应开关后，这里的数字会跟着变化。
          </div>
        </section>
      </div>
    </div>
  );
}
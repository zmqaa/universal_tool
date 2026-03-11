import { startTransition, useDeferredValue, useState } from "react";
import {
  normalizeSqlKeywordCase,
  type SqlKeywordCaseMode,
} from "../lib/sqlKeywordCase";

const SAMPLE_SQL = [
  "select order_id, customer_name, status",
  "from order_events",
  "where status = 'select pending'",
  "  and source in (",
  "    select source",
  "    from source_registry",
  "    where is_active = 1",
  "  )",
  "order by created_at desc;",
  "",
  "-- insert into audit_log should stay in comment",
  "insert into audit_log(message) values ('insert should stay as text');",
].join("\n");

const caseOptions: Array<{
  id: SqlKeywordCaseMode;
  title: string;
  description: string;
}> = [
  {
    id: "upper",
    title: "关键字转大写",
    description: "把 select、insert、where 这类常见关键字统一成大写。",
  },
  {
    id: "lower",
    title: "关键字转小写",
    description: "把 SELECT、INSERT、WHERE 这类常见关键字统一成小写。",
  },
];

export function SqlKeywordCasePage() {
  const [source, setSource] = useState("");
  const [keywordCaseMode, setKeywordCaseMode] = useState<SqlKeywordCaseMode>("upper");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const deferredSource = useDeferredValue(source);
  const result = normalizeSqlKeywordCase(deferredSource, keywordCaseMode);
  const hasInput = deferredSource.trim().length > 0;
  const hasNoMatches = hasInput && result.matchedKeywordCount === 0;
  const alreadyNormalized = hasInput && result.matchedKeywordCount > 0 && result.changedKeywordCount === 0;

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
      setSource(SAMPLE_SQL);
      setKeywordCaseMode("upper");
    });
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>SQL 关键字标准化</h2>
          <p>
            把 SQL 里的常见关键字统一成大写或小写，便于团队约定风格，同时尽量保持原始排版不变。
          </p>
        </div>
        <div className="badge-row">
          <span className="badge">仅改关键字</span>
          <span className="badge">保留字符串和注释</span>
          <span className="badge">适合快速整理存量 SQL</span>
        </div>
      </section>

      <div className="split-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>输入与模式</h3>
              <p>粘贴 SQL 后选择目标大小写，右侧会立即给出标准化结果。</p>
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
            <span>SQL 原文</span>
            <textarea
              className="text-area code-block"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder="例如粘贴一段 select / insert / update / delete 语句。"
            />
          </label>

          <div className="mode-grid">
            {caseOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={
                  option.id === keywordCaseMode ? "mode-card active" : "mode-card"
                }
                onClick={() => setKeywordCaseMode(option.id)}
              >
                <strong>{option.title}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>

          <div className="note-panel">
            默认会跳过单引号字符串、双引号或反引号标识符、方括号标识符，以及 -- 和 /* */ 注释内容。
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>标准化结果</h3>
              <p>输出会尽量保留原有换行和缩进，只对识别出的常见 SQL 关键字做大小写转换。</p>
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
              <strong>{result.lineCount}</strong>
              <span>输入行数</span>
            </article>
            <article className="stat-card">
              <strong>{result.matchedKeywordCount}</strong>
              <span>命中关键字</span>
            </article>
            <article className="stat-card">
              <strong>{result.changedKeywordCount}</strong>
              <span>实际改写</span>
            </article>
            <article className="stat-card">
              <strong>{result.protectedSegmentCount}</strong>
              <span>保护片段</span>
            </article>
          </div>

          <div className="output-meta">
            <span className="muted">
              当前模式：{keywordCaseMode === "upper" ? "关键字大写" : "关键字小写"}
            </span>
            <span className="muted">保持原始结构与空白</span>
          </div>

          <textarea
            className="text-area readonly code-block"
            readOnly
            value={result.output}
            placeholder="这里会出现标准化后的 SQL。"
          />

          {hasNoMatches ? (
            <div className="notice-list">
              <div className="notice">没有识别到常见 SQL 关键字，输出与输入保持一致。</div>
            </div>
          ) : null}

          {alreadyNormalized ? (
            <div className="notice-list">
              <div className="notice">当前 SQL 已经符合目标大小写，本次无需改写。</div>
            </div>
          ) : null}

          <div className="note-panel">
            适合整理 select、insert、update、delete、join、where、group by、order by 等常见关键字风格。
          </div>
        </section>
      </div>
    </div>
  );
}
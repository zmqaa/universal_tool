import { startTransition, useDeferredValue, useState } from "react";
import { JsonTree } from "../components/JsonTree";
import { analyzeJsonText } from "../lib/jsonTools";

const SAMPLE_JSON = JSON.stringify(
  {
    source: "order-sync",
    generatedAt: "2026-03-10T09:00:00+08:00",
    records: [
      {
        externalId: 732291016,
        status: "pending",
        tags: ["sync", "priority"],
        meta: {
          owner: "ops",
          retry: 1,
        },
      },
      {
        externalId: 743738317,
        status: "done",
        tags: ["archive"],
        meta: {
          owner: "finance",
          retry: 0,
        },
      },
    ],
    summary: {
      total: 2,
      valid: true,
    },
  },
  null,
  0,
);

export function JsonExplorerPage() {
  const [input, setInput] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [expandDepth, setExpandDepth] = useState(2);
  const [resetKey, setResetKey] = useState(0);

  const deferredInput = useDeferredValue(input);
  const analysis = analyzeJsonText(deferredInput);

  function updateExpansion(nextDepth: number) {
    setExpandDepth(nextDepth);
    setResetKey((value) => value + 1);
  }

  async function copyFormatted() {
    if (!analysis.isValid) {
      return;
    }

    try {
      await navigator.clipboard.writeText(analysis.formatted);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }

    window.setTimeout(() => setCopyState("idle"), 1600);
  }

  function loadSample() {
    startTransition(() => {
      setInput(SAMPLE_JSON);
      updateExpansion(2);
    });
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>JSON 展开器</h2>
          <p>
            粘贴原始 JSON 后会自动校验和格式化。右侧同时给出标准化文本和树形展开视图，更适合排查层级结构。
          </p>
        </div>
        <div className="badge-row">
          <span className="badge">格式化</span>
          <span className="badge">压缩回写</span>
          <span className="badge">树形浏览</span>
        </div>
      </section>

      <div className="json-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>输入 JSON</h3>
              <p>你可以直接粘贴接口返回、日志中的 payload，或者配置文件片段。</p>
            </div>
            <div className="action-row">
              <button type="button" className="button secondary" onClick={loadSample}>
                载入示例
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => setInput("")}
              >
                清空输入
              </button>
            </div>
          </div>

          <label className="field">
            <span>原始内容</span>
            <textarea
              className="text-area code-block"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder='例如：{"id":1,"items":[{"name":"demo"}]}'
            />
          </label>

          {!analysis.isEmpty && !analysis.isValid && analysis.error ? (
            <div className="notice-list">
              <div className="notice">JSON 解析失败：{analysis.error}</div>
            </div>
          ) : null}
        </section>

        <div className="json-right">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h3>格式化结果</h3>
                <p>格式正确时，这里会给出可直接复制的整洁 JSON。</p>
              </div>
              <div className="action-row">
                <button
                  type="button"
                  className="button"
                  onClick={copyFormatted}
                  disabled={!analysis.isValid}
                >
                  {copyState === "copied"
                    ? "已复制"
                    : copyState === "error"
                      ? "复制失败"
                      : "复制格式化结果"}
                </button>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => analysis.isValid && setInput(analysis.formatted)}
                  disabled={!analysis.isValid}
                >
                  回写格式化
                </button>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => analysis.isValid && setInput(analysis.minified)}
                  disabled={!analysis.isValid}
                >
                  压缩回写
                </button>
              </div>
            </div>

            {analysis.isValid && analysis.stats ? (
              <>
                <div className="stats-grid">
                  <article className="stat-card">
                    <strong>{analysis.stats.rootType}</strong>
                    <span>根类型</span>
                  </article>
                  <article className="stat-card">
                    <strong>{analysis.stats.nodeCount}</strong>
                    <span>节点总数</span>
                  </article>
                  <article className="stat-card">
                    <strong>{analysis.stats.keyCount}</strong>
                    <span>键数量</span>
                  </article>
                  <article className="stat-card">
                    <strong>{analysis.stats.maxDepth}</strong>
                    <span>最大深度</span>
                  </article>
                </div>

                <textarea
                  className="text-area readonly code-block"
                  readOnly
                  value={analysis.formatted}
                />
              </>
            ) : (
              <div className="placeholder">
                <div>
                  <strong>等待有效 JSON</strong>
                  <p>粘贴一段 JSON 后，这里会显示格式化结果。</p>
                </div>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3>树形查看</h3>
                <p>遇到嵌套对象、数组或长 payload 时，这里比纯文本更容易定位结构。</p>
              </div>
              <div className="action-row">
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => updateExpansion(0)}
                  disabled={!analysis.isValid}
                >
                  全部折叠
                </button>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => updateExpansion(2)}
                  disabled={!analysis.isValid}
                >
                  展开 2 层
                </button>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => updateExpansion(99)}
                  disabled={!analysis.isValid}
                >
                  全部展开
                </button>
              </div>
            </div>

            {analysis.isValid ? (
              <JsonTree
                value={analysis.value}
                expandDepth={expandDepth}
                resetKey={resetKey}
              />
            ) : (
              <div className="placeholder">
                <div>
                  <strong>树形视图暂不可用</strong>
                  <p>JSON 校验通过后，这里会按层级展开。</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
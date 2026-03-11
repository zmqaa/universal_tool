import { Link } from "react-router-dom";

const modules = [
  {
    title: "批量文本工坊",
    href: "/text-workbench",
    description: "按行文本转 SQL、列表和 JSON 数组。",
  },
  {
    title: "SQL 关键字标准化",
    href: "/sql-keyword-case",
    description: "统一 select、insert、join、where 等关键字大小写，同时保留原排版。",
  },
  {
    title: "JSON 展开器",
    href: "/json-explorer",
    description: "格式化压缩 JSON，并按树形结构展开查看。",
  },
];

export function HomePage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h2>首页</h2>
          <p>选一个工具直接开始用。</p>
        </div>
      </section>

      <section className="card-grid">
        {modules.map((module) => (
          <article key={module.title} className="module-card">
            <h3>{module.title}</h3>
            <p className="module-copy">{module.description}</p>
            <Link className="link-button" to={module.href}>
              打开工具
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
import { NavLink } from "react-router-dom";

const navItems = [
  {
    to: "/",
    title: "首页",
    description: "站点定位、模块入口和扩展方向。",
  },
  {
    to: "/text-workbench",
    title: "批量文本工坊",
    description: "按行文本转 SQL、IN 子句、引号列表或 JSON 数组。",
  },
  {
    to: "/sql-keyword-case",
    title: "SQL 关键字标准化",
    description: "把 select、insert、where 等关键字统一成大写或小写。",
  },
  {
    to: "/json-explorer",
    title: "JSON 展开器",
    description: "格式化压缩 JSON，并用树形结构展开查看。",
  },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true" />
        <div>
          <p className="sidebar-title">Tool Station</p>
          <p className="sidebar-caption">
            为高频数据清洗和开发辅助准备的私人工具栏。
          </p>
        </div>
      </div>

      <nav className="nav-group" aria-label="站点导航">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <span className="nav-title">{item.title}</span>
            <span className="nav-desc">{item.description}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <strong>模块化结构</strong>
        <p>
          新增一个工具页，再补一条导航入口，就能继续把这个站长成自己的工具中心。
        </p>
      </div>
    </aside>
  );
}
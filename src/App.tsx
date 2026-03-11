import { Navigate, Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { HomePage } from "./pages/HomePage";
import { JsonExplorerPage } from "./pages/JsonExplorerPage";
import { SqlKeywordCasePage } from "./pages/SqlKeywordCasePage";
import { TextWorkbenchPage } from "./pages/TextWorkbenchPage";

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <header className="app-header">
          <section className="header-panel compact">
            <div>
              <p className="eyebrow">Universal Tool Station</p>
              <h1>Tool Station</h1>
            </div>
            <p className="lead">批量文本处理、SQL 整理和 JSON 阅读工具。</p>
          </section>
        </header>

        <main className="app-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/text-workbench" element={<TextWorkbenchPage />} />
            <Route path="/sql-keyword-case" element={<SqlKeywordCasePage />} />
            <Route path="/json-explorer" element={<JsonExplorerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
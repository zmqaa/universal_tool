# Universal Tool Station

一个面向日常数据处理的小型工具站，适合部署到 GitHub Pages。当前版本先落地两个核心工具：

- 批量文本工坊：把按行分隔的文本直接转换成 SQL INSERT、IN 子句、引号列表或 JSON 数组。
- JSON 展开器：把压成一团的 JSON 重新格式化，并提供树形结构展开查看。

## 已完成的产品形态

- 首页：介绍站点定位、现有能力和后续扩展方向。
- 侧边栏导航：每个功能都是独立入口，后续加新工具只需要新增页面并注册路由。
- GitHub Pages 兼容部署：使用相对路径资源和 Hash 路由，避免静态托管时的刷新 404 问题。

## 可以继续扩展的工具方向

- CSV 和 Excel 辅助：列裁剪、批量去重、字段映射。
- 编码和转义：URL、Base64、正则、SQL 字符串转义。
- 开发向格式化：YAML、JWT、时间戳、HTTP 请求片段。

## 本地运行

1. 安装依赖：npm install
2. 启动开发环境：npm run dev
3. 产出构建文件：npm run build

## 发布到 GitHub Pages

1. 新建 GitHub 仓库并推送到 main 分支。
2. 在仓库 Settings -> Pages 中将 Source 设为 GitHub Actions。
3. 推送后会自动执行 .github/workflows/deploy.yml，把 dist 发布到 Pages。

## 目录约定

- src/pages：每个工具页一个文件。
- src/components：共享界面组件。
- src/lib：转换逻辑和纯函数。
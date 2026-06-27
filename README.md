# 专业报告智能分析助手

基于 DeepSeek API 的课程报告智能诊断、评分、修改与优化工具。

**核心定位**：不是让 AI 代写报告，而是用 AI 辅助分析、诊断和优化专业报告。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + Vite |
| 后端 | Node.js + Express |
| 样式 | 纯 CSS（CSS Variables + 响应式布局） |
| API | DeepSeek Chat Completions API |
| 文档解析 | mammoth（前端解析 .docx） |
| 环境变量 | dotenv |

## 项目结构

```
├── package.json
├── vite.config.js
├── index.html
├── .env.example              # 环境变量模板
├── .gitignore
├── README.md
├── server/                   # 后端
│   ├── index.js              # Express 入口 + 静态资源托管
│   ├── deepseekClient.js     # DeepSeek API 封装
│   ├── prompts.js            # System Prompt（4 种分析模式 + 对比模式）
│   └── mockData.js           # 演示模式模拟数据
├── src/                      # 前端
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   └── components/           # 15+ 组件
└── dist/                     # 构建产物（npm run build 后生成）
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 | 无（未配置时进入演示模式） |
| `DEEPSEEK_BASE_URL` | API 基础地址 | `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | 模型名称 | `deepseek-v4-flash` |
| `PORT` | 生产环境端口 | `3000` |

## 本地开发

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Key（可选）

```bash
# 复制模板
cp .env.example .env

# 编辑 .env，填入 API Key
# DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx
```

> 不配置 API Key 也可以运行，系统会自动使用模拟数据进行演示。

### 3. 启动开发服务器

```bash
npm run dev
```

- 前端：http://localhost:5173
- 后端：http://localhost:3001

开发模式下，Vite 将 `/api` 请求代理到 Express 后端。

### 4. 构建前端

```bash
npm run build
```

产物输出到 `dist/` 目录。

## 生产部署

### 方式一：直接部署（单机 / VPS）

```bash
# 1. 安装依赖
npm install

# 2. 构建前端
npm run build

# 3. 配置 API Key
cp .env.example .env
# 编辑 .env 填入 DEEPSEEK_API_KEY

# 4. 启动服务
npm start
```

生产环境下 Express 会自动托管 `dist/` 静态文件，访问 `http://<服务器IP>:3000` 即可使用。

建议配合进程守护工具（如 PM2）运行：

```bash
npm install -g pm2
pm2 start server/index.js --name report-analyzer
pm2 save
pm2 startup
```

### 方式二：Docker 部署

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "server/index.js"]
```

```bash
docker build -t report-analyzer .
docker run -d -p 3000:3000 --env-file .env report-analyzer
```

### 方式三：部署到云平台

**Railway / Render / Heroku 等：**

1. 推送代码到 GitHub
2. 在平台中连接仓库
3. 设置 Build Command：`npm install && npm run build`
4. 设置 Start Command：`npm start`
5. 在平台环境变量中设置 `DEEPSEEK_API_KEY`
6. 平台会自动分配 `PORT`，Express 已适配

### 局域网访问

开发模式局域网访问：

```bash
# vite.config.js 中取消注释 --host 或修改 server.host
npm run dev -- --host 0.0.0.0
```

生产模式：其他设备直接访问 `http://<本机IP>:3000`

## 验证部署是否成功

### 健康检查

```bash
curl http://localhost:3000/api/health
```

返回示例：

```json
{"status":"ok","mockMode":false,"model":"deepseek-v4-flash","production":true}
```

- `mockMode: true` 表示演示模式（未配置 API Key）
- `mockMode: false` 表示 API 模式（已配置 API Key）

### 测试分析接口

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"reportText":"专业导论课程学习报告。本学期学习了计算机科学导论课程，对专业有了基本认识。课程涵盖算法、数据结构、操作系统等核心内容...（至少100字）","reportType":"专业导论报告","focus":["专业性","逻辑结构"],"analysisMode":"深度分析"}'
```

### 测试对比接口

```bash
curl -X POST http://localhost:3000/api/compare \
  -H "Content-Type: application/json" \
  -d '{"beforeText":"（至少100字的修改前报告）","afterText":"（至少100字的修改后报告）","reportType":"专业导论报告"}'
```

### 验证前端页面

浏览器访问 `http://localhost:3000`，确认：
- 页面正常加载
- 输入报告后点击分析，AI 返回结果
- 所有 Tab 正常切换
- 文件导入功能正常
- 对比分析功能正常

## 功能说明

| 功能 | 说明 |
|------|------|
| 文本输入 | 支持粘贴专业报告内容，实时字数统计 |
| 文件导入 | 支持 DOCX / TXT / MD 拖拽或点击上传（mammoth 解析） |
| 5 种示例报告 | 下拉选择自动填入示例文本 |
| 4 种分析模式 | 快速诊断 / 深度分析 / 教师视角 / 修改优化 |
| 9 个结果 Tab | 总览、维度评分、结构识别、段落分析、问题诊断、修改建议、修改助手、优化示例、教师视角 |
| 对比分析 | 修改前/修改后分别导入，一键对比 |
| 自动识别类型 | 根据内容关键词匹配报告类型 |
| 文本质量预检 | 字数/段落/结构/口语化实时检查 |
| 历史记录 | localStorage 保存最近 5 次分析 |
| 导出功能 | 复制结果、导出 MD/TXT、导出建议、打印 |
| Mock 模式 | 未配置 API Key 时自动使用模拟数据 |

## 常见问题

**Q: 部署后页面刷新出现 404？**

A: Express 已配置 SPA fallback，非 API 路由全部返回 index.html。如果仍有问题，请确认已执行 `npm run build` 生成 dist 目录。

**Q: API Key 会暴露到前端吗？**

A: 不会。API Key 仅存在后端 `.env` 文件中，前端通过 `/api/*` 相对路径调用，Express 后端转发至 DeepSeek。

**Q: 如何更换 DeepSeek 模型？**

A: 编辑 `.env` 中的 `DEEPSEEK_MODEL`，例如改为 `deepseek-chat`，重启服务即可。

## License

本项目仅用于课程学习与展示目的。

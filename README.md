# AI Company Graph · 全球 AI 科技公司生态位图谱

收集全球 AI 科技公司及其生态位分层（L0–L5）、核心护城河与上下游关系的交互式 Web 应用。

**数据与代码完全解耦**：以后无需修改前端代码，只需维护 `public/data/*.json` 文件，刷新浏览器即可看到最新内容。

## 数据目录（唯一数据源）

```text
public/data/
├── layers.json      # 生态位层级、细分赛道、大区与关系类型定义
├── companies.json   # 全球 AI 科技公司条目
├── relations.json   # 上下游供应、云托管、投资、集成与竞争关系
└── schema.json      # companies.json 的 JSON Schema（编辑器校验与字段说明）
```

### 日常扩充数据的两种方式

1. **直接编辑 JSON（推荐）**
   - 在 `public/data/companies.json` 中追加公司对象（字段参考 `schema.json`）。
   - 在 `public/data/relations.json` 中追加关系（确保 `source` 与 `target` 匹配公司 `id`）。
   - 运行校验命令确认无拼写或引用错误：
     ```bash
     npm run validate-data
     ```
2. **在网页端录入后导回仓库**
   - 点击右上角 **「收录公司」** 添加新公司（先暂存于浏览器 `localStorage`）。
   - 点击右上角 **「导出 JSON」** 下载 `companies.json`，直接覆盖仓库里的 `public/data/companies.json`。

## 本地运行与校验

```bash
npm install
npm run validate-data   # 校验 public/data/*.json 的完整性与关联引用
npm run dev             # 启动本地开发服务器
npm run build           # 类型检查并构建生产包
```

## 生态位分层模型

- `L5` 具身智能与终端生态（人形机器人、自动驾驶、端侧芯片与终端、机器人大脑）
- `L4` AI 原生应用与垂直行业（AI 搜索与助手、视频与创意生成、编程与办公 SaaS、垂直行业 Agent）
- `L3` 数据、工具与开发平台（开源与模型托管、数据与湖仓平台、Agent 编排与监控、向量库与部署）
- `L2` 基础大模型层（前沿闭源通用模型、开源权重模型、多模态与音频视频）
- `L1` 云与 AI 基础设施层（超大规模云巨头、AI 专有算力云、高速推理服务）
- `L0` 算力与半导体芯片层（GPU 与加速芯片、定制 ASIC 与网络、晶圆代工与光刻、新型推理架构）

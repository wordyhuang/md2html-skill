<p align="center">
  <a href="#chinese">中文</a> · <a href="#english">English</a>
</p>

***

<a id="chinese"></a>

# md2htmlSkill

<p align="center">
将 Markdown 文件转换为精美的 HTML 页面<br/>
MD → JSON → HTML 两阶段管道，零依赖渲染
</p>

## 功能特性

- **两阶段管道**：MD 文件 → JSON（机器中间态）→ 自包含 HTML
- **零依赖渲染**：生成的 HTML 内嵌 CSS + JS，双击即可在浏览器中查看
- **复杂语法支持**：GFM 表格、删除线、代码块语法高亮、YAML front matter
- **自动目录**：根据标题层级自动生成 TOC，支持点击跳转
- **响应式布局**：桌面端和移动端均可正常阅读
- **低 Token 消耗**：纯 Python 本地解析，不依赖大模型生成，Token 消耗极低

## 架构

```
MD 文件 ──→ md_to_json.py ──→ JSON ──→ render_html.py --embed ──→ 单文件 HTML
              (Python 解析器)         (机器中间态)         (内嵌模式)      (浏览器直接打开)
```

## 为 Agent 安装此 Skill

**将下面这段话复制发送给你的 Agent，即可自动安装：**

> 请帮我安装 md2htmlSkill：优先从 GitHub 仓库 `wordyhuang/md2html-skill` 完整克隆到当前工作目录的 `.trae/skills/md2htmlSkill/`；如果 GitHub 访问失败，改用备份地址 `https://gitee.com/wordy_huang/md2html-skill`。克隆后请根据实际项目路径更新 SKILL.md 中的路径配置。

如果上述指令不被支持，也可以手动执行：

```bash
mkdir -p .trae/skills/md2htmlSkill
git clone https://github.com/wordyhuang/md2html-skill.git .trae/skills/md2htmlSkill \
  || git clone https://gitee.com/wordy_huang/md2html-skill.git .trae/skills/md2htmlSkill
```

## 快速开始

### 安装依赖

```bash
pip install markdown-it-py pyyaml
```

### 使用方式

```bash
# 第一步：MD 转 JSON
python code/md_to_json.py input.md -o output/input.json

# 第二步：JSON 转自包含 HTML（--embed 内嵌模式）
python code/render_html.py output/input.json -o output/input.html --embed
```

生成的 `output/input.html` 是一个完整的单文件，双击即可在浏览器中查看。

### 自定义模板

渲染基于 `code/templates/` 下的模板文件，用占位符替换内容：

```bash
# 指定 HTML 模板与主题 CSS（可传路径，也可传 templates 目录内的文件名）
python code/render_html.py output/input.json -o output/input.html --embed \
  -t custom.html -c custom_theme.css
```

模板可用占位符：`{{ lang }}`、`{{ title }}`、`{{ css }}`、`{{ data }}`、`{{ body_attrs }}`、`{{ renderer_js }}`，其中 `{{ data }}` 与 `{{ renderer_js }}` 为必需项。

内置模板：

| 模板 | 说明 |
| --- | --- |
| `default.html` | 经典静态模板，纯静态 HTML，内置目录与明暗切换 |
| `workdesktop.html` | 默认模板，WorkDesktop AI 中后台外壳（UMD 模式）：`wd-station` 外框架、`wd-anchor` 右侧锚点导航、`el-backtop` 回到顶部、顶栏明暗切换按钮、底部状态栏（含 GitHub / Gitee 仓库地址）；移动端目录收进右上角抽屉；引用块渲染为 `wd-tips` 提示条 |

`workdesktop.html` 会内联 `code/templates/vendor/` 下的 UMD 资源（Vue、Element Plus、图标、workdesktop-ai），生成结果仍是离线可用的单文件：

响应式：>1200px 显示右侧悬浮锚点导航；≤1200px 改用文内目录；≤768px 隐藏文内目录，改为顶栏右上角按钮打开的抽屉目录，同时收紧留白、允许状态栏换行、回到顶部按钮自动内收，顶部标题单行省略以防横向溢出。

明暗模式：顶栏右侧按钮切换，选择记忆在 `localStorage`（`md-theme`），首次访问跟随系统偏好。

Markdown 元素映射：正文引用块（`blockquote`）在渲染后转换为 `wd-tips` 提示条（`type="box"`、`icon="InfoFilled"`、`bg-type="auto"`），保留行内代码等富文本，并适配明暗主题。

```bash
python code/render_html.py output/input.json -o output/input.html --embed -t workdesktop
```

## 项目结构

```
md2htmlSkill/
├── SKILL.md                         # Skill 定义文件
├── code/
│   ├── md_to_json.py                # MD → JSON 解析器
│   ├── render_html.py               # JSON → HTML 生成器
│   ├── viewer.html                  # 通用查看器（URL 参数模式）
│   ├── renderer/renderer.js         # JS 动态渲染器模板
│   ├── templates/default.html       # 经典 HTML 模板
│   ├── templates/workdesktop.html   # 默认模板（WorkDesktop AI UMD）
│   ├── templates/vendor/            # 模板内联的 UMD 资源
│   ├── templates/default_theme.css  # 默认 CSS 主题
│   └── requirements.txt            # Python 依赖
├── document/
│   └── PRD_v1.0.md                  # 产品需求规格说明书
├── output/                          # 生成的文件（gitignore）
└── README.md
```

## JSON 结构

JSON 是纯机器接口，结构清晰，方便程序读取：

```json
{
  "version": "1.0",
  "metadata": { "title": "...", "author": "..." },
  "toc": [{ "id": "section-1", "level": 1, "text": "标题" }],
  "blocks": [
    { "type": "heading", "level": 1, "text": "...", "id": "..." },
    { "type": "paragraph", "content": [...] },
    { "type": "code_block", "lang": "python", "content": "..." },
    { "type": "table", "header": [...], "rows": [...], "align": [...] },
    { "type": "list", "ordered": false, "items": [...] },
    { "type": "blockquote", "content": [...] }
  ]
}
```

## 支持的语法

| 类型   | 支持项                                   |
| ---- | ------------------------------------- |
| 标题   | H1 - H6                               |
| 行内元素 | 加粗、斜体、删除线、行内代码、链接、图片                  |
| 代码块  | 多语言语法高亮（Python/JS/Bash/JSON/HTML/CSS） |
| 表格   | GFM 表格，支持对齐方式                         |
| 列表   | 有序/无序列表，支持嵌套                          |
| 引用   | 引用块，支持嵌套                              |
| 元数据  | YAML front matter（标题、作者、日期）           |
| 其他   | 水平线、自动目录（TOC）                         |

## 许可

MIT

***

<a id="english"></a>

# md2htmlSkill

<p align="center">
Convert Markdown files to beautifully rendered HTML pages<br/>
MD → JSON → HTML two-stage pipeline, zero-dependency rendering
</p>

## Features

- **Two-stage pipeline**: MD file → JSON (machine-intermediate) → Self-contained HTML
- **Zero-dependency rendering**: Generated HTML embeds CSS + JS, open directly in browser
- **Complex syntax support**: GFM tables, strikethrough, code block syntax highlighting, YAML front matter
- **Auto-generated TOC**: Automatically generates table of contents with click-to-jump
- **Responsive layout**: Works on both desktop and mobile
- **Low token consumption**: Pure Python local parsing, no LLM dependency, minimal token usage

## Architecture

```
MD File ──→ md_to_json.py ──→ JSON ──→ render_html.py --embed ──→ Single HTML File
             (Python Parser)        (Intermediate)          (Embed Mode)     (Open in Browser)
```

## Install for Agents

**Copy and send the text below to your Agent to auto-install:**

> Please install md2htmlSkill: clone the GitHub repo `wordyhuang/md2html-skill` into `.trae/skills/md2htmlSkill/` in the current workspace. If GitHub is unreachable, fall back to the mirror `https://gitee.com/wordy_huang/md2html-skill`. Then update the paths in SKILL.md to match your actual project layout.

If the above instruction is not supported, run manually:

```bash
mkdir -p .trae/skills/md2htmlSkill
git clone https://github.com/wordyhuang/md2html-skill.git .trae/skills/md2htmlSkill \
  || git clone https://gitee.com/wordy_huang/md2html-skill.git .trae/skills/md2htmlSkill
```

## Quick Start

### Install Dependencies

```bash
pip install markdown-it-py pyyaml
```

### Usage

```bash
# Step 1: Convert MD to JSON
python code/md_to_json.py input.md -o output/input.json

# Step 2: Convert JSON to self-contained HTML (--embed mode)
python code/render_html.py output/input.json -o output/input.html --embed
```

The generated `output/input.html` is a complete single file — just double-click to view in browser.

### Custom Templates

Rendering is driven by template files under `code/templates/`, with placeholder substitution:

```bash
# Specify an HTML template and theme CSS (path or filename inside templates/)
python code/render_html.py output/input.json -o output/input.html --embed \
  -t custom.html -c custom_theme.css
```

Available placeholders: `{{ lang }}`, `{{ title }}`, `{{ css }}`, `{{ data }}`, `{{ body_attrs }}`, `{{ renderer_js }}`. The `{{ data }}` and `{{ renderer_js }}` placeholders are required.

Built-in templates:

| Template | Description |
| --- | --- |
| `default.html` | Classic static template with built-in TOC and theme toggle |
| `workdesktop.html` | Default template, WorkDesktop AI admin shell (UMD mode): `wd-station` layout, `wd-anchor` right-side outline, `el-backtop`, header dark/light toggle, footer status bar with GitHub / Gitee repo links; mobile outline collapses into a header drawer; blockquotes render as `wd-tips` callouts |

`workdesktop.html` inlines UMD assets from `code/templates/vendor/` (Vue, Element Plus, icons, workdesktop-ai), so the output stays a self-contained offline HTML file:

Responsive: the floating anchor shows above 1200px; below 1200px it falls back to the in-page TOC; below 768px the in-page TOC collapses into a drawer opened from a header button, the layout tightens, the footer wraps, and the back-to-top button moves inward; the header title is single-line ellipsized to prevent horizontal overflow.

Theme: a header toggle switches dark/light, persisted in `localStorage` (`md-theme`); first visit follows the system preference.

Markdown mapping: blockquotes are converted after rendering into `wd-tips` callouts (`type="box"`, `icon="InfoFilled"`, `bg-type="auto"`), preserving rich text such as inline code and adapting to both themes.

```bash
python code/render_html.py output/input.json -o output/input.html --embed -t workdesktop
```

## Project Structure

```
md2htmlSkill/
├── SKILL.md                         # Skill definition
├── code/
│   ├── md_to_json.py                # MD → JSON parser
│   ├── render_html.py               # JSON → HTML generator
│   ├── viewer.html                  # Universal viewer (URL param mode)
│   ├── renderer/renderer.js         # JS dynamic renderer template
│   ├── templates/default.html       # Classic HTML template
│   ├── templates/workdesktop.html   # Default template (WorkDesktop AI UMD)
│   ├── templates/vendor/            # Inlined UMD assets for templates
│   ├── templates/default_theme.css  # Default CSS theme
│   └── requirements.txt            # Python dependencies
├── document/
│   └── PRD_v1.0.md                  # Product requirements spec
├── output/                          # Generated files (gitignored)
└── README.md
```

## JSON Structure

JSON serves as a machine-readable intermediate format:

```json
{
  "version": "1.0",
  "metadata": { "title": "...", "author": "..." },
  "toc": [{ "id": "section-1", "level": 1, "text": "Heading" }],
  "blocks": [
    { "type": "heading", "level": 1, "text": "...", "id": "..." },
    { "type": "paragraph", "content": [...] },
    { "type": "code_block", "lang": "python", "content": "..." },
    { "type": "table", "header": [...], "rows": [...], "align": [...] },
    { "type": "list", "ordered": false, "items": [...] },
    { "type": "blockquote", "content": [...] }
  ]
}
```

## Supported Syntax

| Type       | Supported                                                         |
| ---------- | ----------------------------------------------------------------- |
| Headings   | H1 - H6                                                           |
| Inline     | Bold, italic, strikethrough, inline code, links, images           |
| Code       | Multi-language syntax highlighting (Python/JS/Bash/JSON/HTML/CSS) |
| Tables     | GFM tables with alignment                                         |
| Lists      | Ordered/unordered, nested                                         |
| Blockquote | Nested blockquotes                                                |
| Metadata   | YAML front matter (title, author, date)                           |
| Other      | Horizontal rules, auto-generated TOC                              |

## License

MIT

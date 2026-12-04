"""
JSON to HTML 渲染器
读取 JSON 数据，生成自包含的 HTML 文件
"""

import argparse
import html
import json
import os
import sys

# 获取脚本所在目录
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))


def load_template(template_name: str) -> str:
    """加载模板文件"""
    template_path = os.path.join(SCRIPT_DIR, template_name)
    with open(template_path, "r", encoding="utf-8") as f:
        return f.read()


# 样式加载顺序：Element Plus 基础样式 → WorkDesktop 样式 → 暗黑变量 → 项目主题
CSS_FILES = [
    os.path.join("vendor", "element-plus.css"),
    os.path.join("vendor", "workdesktop.style.css"),
    os.path.join("vendor", "element-plus.dark.css"),
    os.path.join("templates", "default_theme.css"),
]

# 脚本加载顺序：Vue → Element Plus → 图标 → WorkDesktop → 内容渲染器 → 页面外壳
JS_FILES = [
    os.path.join("vendor", "vue.global.prod.js"),
    os.path.join("vendor", "element-plus.full.min.js"),
    os.path.join("vendor", "element-plus-icons.iife.min.js"),
    os.path.join("vendor", "workdesktop.umd.js"),
    os.path.join("renderer", "renderer.js"),
    os.path.join("renderer", "app.js"),
]


def generate_html(json_data: dict, embed: bool = False, data_json: str = "") -> str:
    """生成自包含 HTML"""
    title = json_data.get("metadata", {}).get("title") or "Markdown 文档"

    body_attr = f' data-json="{html.escape(data_json)}"' if data_json else ""

    # 构建 HTML
    html_parts = [
        '<!DOCTYPE html>',
        '<html lang="zh-CN">',
        '<head>',
        '  <meta charset="UTF-8">',
        '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        f'  <title>{html.escape(str(title))}</title>',
        '</head>',
        f'<body{body_attr}>',
    ]

    # 内嵌全部样式，保证单文件离线可用
    for css_file in CSS_FILES:
        html_parts += ['  <style>', load_template(css_file), '  </style>']

    html_parts.append('  <div id="app"></div>')

    if embed:
        # 内嵌模式：JSON 嵌入到 HTML 中
        json_str = json.dumps(json_data, ensure_ascii=False)
        # 防止 </script> 提前闭合标签
        json_str = json_str.replace("</", "<\\/")
        html_parts.append(f'  <script type="application/json" id="md-data">{json_str}</script>')

    # 内嵌全部依赖脚本
    for js_file in JS_FILES:
        html_parts += ['  <script>', load_template(js_file), '  </script>']

    html_parts += ['</body>', '</html>']

    return "\n".join(html_parts)


def render_html(json_path: str, html_path: str, embed: bool = False) -> str:
    """将 JSON 文件渲染为 HTML"""
    with open(json_path, "r", encoding="utf-8") as f:
        json_data = json.load(f)

    data_json = ""
    if not embed:
        # 计算 HTML 到 JSON 的相对路径，保证外链模式能正确定位数据
        html_dir = os.path.dirname(os.path.abspath(html_path))
        data_json = os.path.relpath(os.path.abspath(json_path), html_dir).replace(os.sep, "/")

    html = generate_html(json_data, embed=embed, data_json=data_json)

    os.makedirs(os.path.dirname(os.path.abspath(html_path)), exist_ok=True)
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html)

    return html


def main():
    parser = argparse.ArgumentParser(description="将 JSON 数据渲染为自包含 HTML 文件")
    parser.add_argument("input", help="输入的 .json 文件路径")
    parser.add_argument("-o", "--output", help="输出的 .html 文件路径（默认与输入同名 .html）")
    parser.add_argument("--embed", action="store_true", help="将 JSON 内嵌到 HTML 中（生成单文件）")
    args = parser.parse_args()

    json_path = args.input
    if args.output:
        html_path = args.output
    else:
        html_path = os.path.splitext(json_path)[0] + ".html"

    render_html(json_path, html_path, embed=args.embed)
    mode = "内嵌模式" if args.embed else "外链模式"
    print(f"✓ 已渲染: {json_path} → {html_path} ({mode})")


if __name__ == "__main__":
    main()

# 李英爱的时光线（LYA）

[![Website](https://img.shields.io/badge/website-lya.fan-5b3e8f)](https://lya.fan)
[![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222222?logo=github)](https://pages.github.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

李英爱（Lee Young Ae）个人粉丝向资讯年表站点，整理 1991 年至今的影视作品、广告（CF）、公开活动与相关资讯，按年份归档并标注原始来源链接。

- **线上地址**：<https://lya.fan>
- **技术栈**：Jekyll + Kramdown（GFM）+ 原生 CSS / JavaScript（无前端框架、无第三方运行时依赖）
- **部署方式**：GitHub Pages 从 `main` 分支根目录自动构建

---

## 目录

- [功能特性](#功能特性)
- [项目结构](#项目结构)
- [本地运行](#本地运行)
- [内容维护](#内容维护)
- [样式与主题定制](#样式与主题定制)
- [部署上线](#部署上线)
- [字体、素材与版权声明](#字体素材与版权声明)
- [许可证](#许可证)

## 功能特性

- **Material Design 3 视觉体系**：高贵紫 + 奶油色 + 香槟金点缀的 token 化配色，卡片式布局与圆角层级。
- **暗色模式（暗紫）**：默认跟随系统/浏览器 `prefers-color-scheme`，顶栏按钮支持「跟随系统 → 亮色 → 暗色」三态手动切换，选择保存在浏览器 `localStorage`（键名 `lya-theme`），首屏内联脚本提前应用主题避免闪白。
- **全站搜索**：顶栏搜索按钮或快捷键 `Ctrl+K` 打开搜索面板，基于构建时生成的 `/search.json` 索引纯前端检索，支持键盘上下选择、Enter 打开、Esc 关闭。
- **年份浏览**：首页年份网格、顶栏/页脚「上一年 / 首页 / 下一年」胶囊导航，年份页右下角「年份」悬浮按钮唤起底部弹层（Bottom Sheet）快速跳年；左下角滚动后显示「回到顶部」悬浮按钮。
- **条目结构化展示**：年份页正文里的 `【日期】【类型】正文` 由前端脚本自动解析为日期列、类型徽章（如 `CF`、`资讯`）与摘要文本。
- **响应式与无障碍适配**：宽屏两侧展示《大长今》剧照，移动端隐藏侧栏剧照并在文末展示；支持 `prefers-reduced-motion`、键盘焦点环与语义化 `aria` 标注。

## 项目结构

仓库根目录即 Jekyll 站点源目录：

```text
.
├── _config.yml                 # Jekyll 全局配置（站点信息、时区、域名、kramdown、exclude、默认 layout）
├── _layouts/
│   └── default.html            # 全站唯一布局：head/主题首屏脚本、顶栏、卡片容器、页脚、弹层与脚本引用
├── _includes/
│   └── year-nav.html           # 顶栏与页脚共用的「上一年 / 首页 / 下一年」导航组件
├── assets/
│   ├── css/
│   │   └── style.css           # 全站样式：MD3 token（:root 与 :root[data-theme="dark"] 两套色板）、组件与响应式
│   ├── js/
│   │   ├── site.js             # 交互逻辑：主题三态切换、年份弹层、回顶按钮、条目日期/徽章解析、导航状态
│   │   └── search.js           # 全站搜索逻辑（读取 /search.json，无依赖）
│   ├── fonts/
│   │   ├── GenRyuMin-regular.woff2  # 源流明体子集（正文/标题衬线，常规字重）
│   │   ├── GenRyuMin-bold.woff2     # 源流明体子集（粗字重）
│   │   └── OFL.txt             # 字体 SIL Open Font License 1.1 许可证文本
│   └── img/
│       ├── danjang-full.jpeg              # 《大长今》全身剧照（侧栏/首页代表作）
│       ├── bring-me-home.jpg              # 《请寻找我》剧照（首页代表作卡片）
│       └── sympathy-for-lady-vengeance.jpg # 《亲切的金子》剧照（首页代表作卡片）
├── index.md                    # 首页（title: 首页）：Hero 卡片、代表作卡片、年份网格与官方/粉丝团链接汇总
├── 1991.md … 2026.md           # 各年份资讯页（front matter 含 title 与 year，正文为资讯条目）
├── 未知.md                     # 日期暂不确定的资讯条目汇总（title: 未知，不参与年份网格）
├── search.json                 # Jekyll 模板页（layout: null），构建输出 /search.json 供全站搜索索引使用
├── CNAME                       # 自定义域名绑定文件，内容：lya.fan
├── favicon.ico                 # 站点图标
├── .gitignore                  # 忽略 _site/、.jekyll-cache/、.workbuddy/、系统临时文件等
├── README.md                   # 本说明文档（已在 _config.yml 中排除构建）
└── LICENSE                     # MIT 开源许可证全文（适用于站点代码）
```

> 本地运行后生成的 `_site/` 与 `.jekyll-cache/` 为构建产物与缓存，已被 `.gitignore` 忽略，请勿提交。

## 本地运行

### 1. 环境要求

- **Ruby**：建议 3.0 及以上（本地已在 Windows + Ruby 3.3 环境验证）
- **Jekyll**：4.x（直接安装官方 `jekyll` gem 即可；GitHub Pages 线上使用其官方托管的 Jekyll 构建环境）
- **Git**：用于克隆仓库与提交推送

安装 Jekyll（如尚未安装）：

```bash
gem install jekyll
```

### 2. 克隆与启动

```bash
git clone https://github.com/achezhang/LYA.git
cd LYA
```

启动本地预览服务器（自动增量构建并监听文件变化）：

```bash
jekyll serve --host 127.0.0.1 --port 4000
```

浏览器访问：

```text
http://127.0.0.1:4000/
```

常用命令：

```bash
# 仅执行一次完整构建，产物输出到 _site/
jekyll build

# 不监听文件变化（构建更快、占用更低）
jekyll serve --host 127.0.0.1 --port 4000 --no-watch

# 清理构建产物与缓存
jekyll clean
```

**Windows 提示**：

- 仓库内包含中文文件名（如 `未知.md`），请将终端与编辑器文件编码保持为 **UTF-8**；如遇到 Git 中文路径显示为八进制转义，可执行 `git config core.quotepath false`。
- 若本机 `4000` 端口被占用，把 `--port` 换成 `4001` 等空闲端口即可。
- 预览时建议指定 `--host 127.0.0.1`，避免绑定局域网地址带来的防火墙弹窗。

## 内容维护

### 1. 年份页面格式

每个年份对应根目录下一个 `YYYY.md` 文件，front matter 必须包含 `title` 和数字类型的 `year`：

```markdown
---
title: "1991"
year: 1991
---

<a href="https://weibo.com/..." rel="nofollow">【1991.03.01】【资讯】条目正文描述</a>

<a href="https://weibo.com/..." rel="nofollow">【1991.01.08】【CF】李英爱CF,Mamonde</a>
```

约定说明：

- 每条资讯是独立的一个 `<a>` 标签（之间留空行，Kramdown 会将其渲染为独立段落）。
- 链接文本遵循 `【YYYY.MM.DD】【类型】正文` 格式；`【类型】` 可省略（例如 `【1991.03.01】正文`），日期支持 `1991.3.1` 这类不补零写法。
- `site.js` 会把匹配成功的条目自动拆成 `MM.DD` 日期、类型徽章与正文；不匹配的纯文本链接会保留原始样式正常显示。
- 新建一个带 `year` 的年份 `.md` 后，**年份网格、底部年份弹层、顶栏相邻年份跳转与全站搜索索引都会自动收录**，无需手动修改导航模板。

### 2. 日期未知的条目

暂时无法确认年份的内容放入 `未知.md`，格式沿用该文件现有的 `<ul><li><a ...>` 列表即可。它没有 `year` 字段，不会进入年份网格，但仍会出现在搜索索引中。

### 3. 跨年维护清单

- 新增年份页面后，可同步检查 `index.md` 顶部 Hero 卡片中的年份范围 chip（如 `1991–2026`）与「代表作」卡片链接是否需要更新。
- 首页的官网/社交账号、粉丝团、参考资料等外链直接编辑 `index.md` 中对应区块。

## 样式与主题定制

- **改配色**：`assets/css/style.css` 的颜色集中在文件顶部的 `:root`（浅色）和文件末尾的 `:root[data-theme="dark"]`（暗色）两组 CSS 自定义属性中。除 MD3 语义色（`--primary`、`--surface` 等）外，顶栏、Hero 卡片、印章、页脚等组件级渐变与半透明色也已抽成 `--bar-bg`、`--hero-bg-image` 等变量，换肤只需改这两段，避免只改 `:root` 导致局部残留旧色。
- **改交互**：主题切换、年份弹层、回顶与条目解析在 `assets/js/site.js`；搜索面板在 `assets/js/search.js`。
- **防静态资源缓存**：修改 `style.css` 后，建议同步递增 `_layouts/default.html` 中引用样式的版本号参数（如 `style.css?v=12`），避免访客浏览器沿用旧缓存。

## 部署上线

本站使用 GitHub Pages **Deploy from a branch** 模式，无需 GitHub Actions 工作流：

1. 将改动提交并推送到 `main` 分支：
   ```bash
   git add .
   git commit -m "更新说明"
   git push origin main
   ```
2. 在仓库 **Settings → Pages** 中确认配置为：`Source: Deploy from a branch`，分支 `main` / 目录 `/(root)`。
3. 推送后 GitHub 会自动执行 Jekyll 构建并发布，通常 1～3 分钟内生效。
4. **自定义域名**：根目录 `CNAME` 内容为 `lya.fan`，DNS 需将 `lya.fan` 的 `CNAME` 记录指向 `achezhang.github.io`（或在仓库 Pages 设置中绑定自定义域名并开启 Enforce HTTPS）。
5. `_config.yml` 中 `url: "https://lya.fan"`、`baseurl: ""` 对应根域名部署；若改为 `https://achezhang.github.io/LYA/` 子路径访问，需将 `baseurl` 改为 `"/LYA"` 并移除 `CNAME`。

## 字体、素材与版权声明

- **代码与样式**：以 [MIT License](./LICENSE) 开源，欢迎复用建站代码。
- **字体**：站内使用的源流明体（GenRyuMin）采用 [SIL Open Font License 1.1](./assets/fonts/OFL.txt)，许可证全文随字体保存在 `assets/fonts/OFL.txt`。
- **文字资讯与图片素材**：资讯内容整理自公开网络来源并附原链接；李英爱相关剧照、肖像及作品图片的著作权与肖像权归原作者、原影视公司或权利方所有。本站为非商业性质的粉丝资料整理站，如存在侵权或来源标注问题，请联系删除或修正。

## 许可证

本项目代码基于 [MIT License](./LICENSE) 开源。

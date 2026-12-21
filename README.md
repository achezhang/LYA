# LYA · 李英爱的时光线

李英爱（Lee Young Ae）影视作品与活动年表。仓库即网站源码，用 GitHub Pages 托管。

- 线上站点：<https://lya.fan/>（绑定的自定义域名，`CNAME` 文件里就是它）
- 备用地址：<https://achezhang.github.io/LYA/>（会自动跳转到自定义域名）
- 构建方式：GitHub Pages 直接读取 `main` 分支根目录，Jekyll 渲染

## 目录结构

```
_config.yml          站点配置（标题、描述、默认布局）
CNAME                自定义域名 lya.fan，删掉这行就回到 achezhang.github.io/LYA/
index.md             首页（官方账号、参考链接、年份入口）
_layouts/default.html 全站页面模板（顶栏 + 年份切换 + 页脚）
_includes/year-nav.html 年份切换导航
assets/css/style.css 全站样式
1991.md ~ 2026.md    各年份条目，一个链接一行
未知.md              年份不详的条目
preview.ps1          本地预览脚本（改完先看效果再提交）
```

## 新增一条资讯

1. 打开对应年份的 `.md`（例如 `2026.md`），按「年份从新到旧」插到最上面：

   ```html
   <a href="https://weibo.com/..." rel="nofollow">【2026.03.01】【资讯】标题</a>
   ```

2. 提交推送：

   ```powershell
   git add -A
   git commit -m "更新 2026 年条目"
   git push
   ```

3. 等 1～2 分钟，线上自动更新。

## 新增一个年份

新建 `2027.md`，顶部加上这段（`year` 决定年份页之间「上一年 / 下一年」的顺序，务必写成数字）：

```markdown
---
title: "2027"
year: 2027
---

<a href="...">【2027.01.01】【资讯】标题</a>
```

首页的年份格子会自动多出 2027，无需手动改首页。

## 本地预览

双击或在 PowerShell 里运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\preview.ps1
```

浏览器会自动打开 <http://localhost:4000/>，改文件后页面自动刷新。`Ctrl + C` 停止。

预览效果与线上一致：用的是同一套模板和样式；`_site/`、`.jekyll-cache/` 是构建产物，已在 `.gitignore` 中忽略。

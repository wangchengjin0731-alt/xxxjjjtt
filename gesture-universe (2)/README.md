# Gesture Universe｜手势宇宙

一个以“用手势探索数字宇宙”为概念的前端交互网页项目。采用 HTML、CSS、原生 JavaScript 和 MediaPipe Hands 实现，适合在 VS Code 中学习、修改，并部署到 GitHub Pages 或 Cloudflare Pages。

## 项目功能

- 响应式单页网站：导航、主视觉、手势玩法、摄像头体验区、项目介绍。
- Canvas 动态宇宙：星球、轨道、星尘粒子、光效。
- 鼠标/触屏交互：移动指针控制宇宙焦点，点击画布触发粒子效果。
- 手势卡片：切换创造、捕捉、探索三种展示模式。
- 摄像头手部识别：使用 MediaPipe Hands 检测手部关键点，演示张开手掌、捏合和移动手掌的响应。
- 移动端导航与自适应布局。
- Git 初始化和 GitHub 推送说明。

## 目录结构

```text
gesture-universe/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   └── favicon.svg
├── .gitignore
├── .gitattributes
├── LICENSE
└── README.md
```

## 本地运行（VS Code）

1. 解压项目 ZIP。
2. VS Code 选择“文件 → 打开文件夹”，打开 `gesture-universe`。
3. 安装 VS Code 扩展 **Live Server**。
4. 右键 `index.html` → **Open with Live Server**。
5. 浏览器打开本地地址后，可先用鼠标移动和点击测试。

摄像头访问需要安全上下文：`localhost` 或 HTTPS。浏览器弹出权限提示时选择允许。

## 手势操作

| 动作 | 网页响应 |
|---|---|
| 鼠标移动 / 触屏 | 星球焦点跟随移动 |
| 点击画布 | 触发粒子爆发 |
| 张开手掌 | 触发星球能量增强 |
| 拇指与食指捏合 | 触发星尘捕捉效果 |
| 移动手掌 | 控制宇宙焦点与轨道视觉 |

> 这是课程演示级手势交互原型。识别阈值、手指状态判断和不同光照下的表现可能需要根据设备继续调试。

## Git：创建本地仓库

在 VS Code 终端（Terminal → New Terminal）执行：

```bash
git init
git add .
git commit -m "Initial commit: Gesture Universe"
```

## GitHub：创建远程仓库并推送

1. 登录 GitHub，点击 **New repository**。
2. 仓库名称填写 `gesture-universe`。
3. 创建时建议不要勾选自动生成 README、License 或 .gitignore（本项目已经包含）。
4. 复制 GitHub 仓库 HTTPS 地址，然后在 VS Code 终端执行：

```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/gesture-universe.git
git push -u origin main
```

把 `YOUR-USERNAME` 替换成你自己的 GitHub 用户名。

后续修改后更新仓库：

```bash
git add .
git commit -m "Update Gesture Universe"
git push
```

## 部署到 Cloudflare Pages

1. 登录 Cloudflare Dashboard。
2. 进入 **Workers & Pages → Create application → Pages**。
3. 选择连接 Git 仓库（Connect to Git）。
4. 授权 GitHub，并选择 `gesture-universe` 仓库。
5. 对纯静态 HTML 项目，Framework preset 选择 **None**。
6. Build command 留空；Build output directory 填 `/` 或 `.`（以当前 Cloudflare 页面要求为准）。
7. 点击部署。之后推送 GitHub 更新，Cloudflare Pages 可自动重新部署。

也可以使用 Cloudflare Pages 的 Direct Upload：上传解压后的项目文件夹内容，确保 `index.html` 位于发布目录根部。

## 技术与外部依赖

- HTML5 / CSS3
- Vanilla JavaScript（无构建工具、无 npm 安装要求）
- Canvas 2D
- MediaPipe Hands（通过 jsDelivr CDN 加载）
- Google Fonts（字体通过网络加载）

摄像头画面由浏览器 `getUserMedia` 获取，当前代码未实现将视频上传到服务器或持久化保存。手部关键点在浏览器中交给 MediaPipe 处理。第三方 CDN 的加载与隐私行为受相应服务商政策约束。

## 常见问题

**摄像头按钮没有反应？**
- 确认浏览器地址是 HTTPS 或 localhost。
- 在浏览器地址栏左侧的网站权限中允许摄像头。
- 关闭其他正在占用摄像头的软件。
- 检查网络是否能访问 jsDelivr CDN。

**页面有样式但没有动画？**
- 确认 `js/main.js` 路径与目录大小写正确。
- 打开浏览器开发者工具 Console 查看报错。

**Git 提示身份未设置？**
```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

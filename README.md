# 俄罗斯方块微信小程序

纯前端微信小程序，可在微信开发者工具中直接打开、预览和上传发布。

## 为什么不用 Spring Boot？

俄罗斯方块的核心逻辑（方块下落、碰撞、消行、计分）都可以在小程序端完成，不需要 Java 后端。  
Spring Boot 更适合做排行榜、账号、支付等服务端能力；当前版本先做成可玩、可发布的小程序。

## 打开方式

1. 安装并打开 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 选择「导入项目」
3. 目录选本仓库根目录（包含 `app.json`、`project.config.json` 的目录）
4. AppID：
   - 测试：可先用「测试号 / 游客模式」
   - 正式发布：把 `project.config.json` 里的 `appid` 改成你的小程序 AppID
5. 编译后即可游玩

## 发布步骤

1. 在微信公众平台注册小程序，拿到 AppID
2. 修改 `project.config.json` 中的 `appid`
3. 开发者工具中点击「上传」
4. 登录微信公众平台 → 版本管理 → 提交审核 → 发布

## 功能

- 经典 7 种方块（I/O/T/S/Z/J/L）
- 左右移动、旋转、软降、硬降、暂存（Hold）
- 消行计分、等级加速
- 影子落点提示
- 本地最高分存储

## 目录结构

```text
├── app.js / app.json / app.wxss
├── project.config.json
├── sitemap.json
├── pages
│   ├── index      # 首页
│   └── game       # 游戏页
└── utils
    └── tetris.js  # 游戏核心逻辑
```

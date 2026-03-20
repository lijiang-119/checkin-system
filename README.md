# 每日宣传任务打卡系统 - Vercel 版本

## 部署说明

### 1. 安装 Vercel CLI

```bash
npm i -g vercel
```

### 2. 登录 Vercel

```bash
vercel login
```

### 3. 创建 Redis 数据库

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 进入 "Storage" 标签
3. 点击 "Create Database" → 选择 "KV"
4. 选择区域（建议选择 Singapore 或 Hong Kong，离中国更近）
5. 创建完成后，点击 "Connect" 连接到你的项目

### 4. 部署项目

```bash
cd vercel-app
vercel --prod
```

### 5. 环境变量配置

部署时会自动配置以下环境变量（通过 Vercel KV 集成）：
- `KV_REST_API_URL`
- `KV_REST_API_TOKEN`

如果需要手动配置，在 Vercel Dashboard → Project Settings → Environment Variables 中添加。

---

## 功能特性

- ✅ 每日宣传任务打卡（朋友圈、小区群、抖音/小红书、微信视频号、其他方式、多平台）
- ✅ 实时统计看板（完成率、部门进度、趋势图表）
- ✅ 员工管理（部门管理、批量导入）
- ✅ 打卡记录查询与导出
- ✅ 自动数据初始化（31名默认员工）
- ✅ 30秒自动刷新数据

---

## 免费额度说明

### Vercel Hobby (免费版)
- 100GB 带宽/月
- 6,000 分钟构建时间/月
- Serverless Function 100GB-hours/月

### Vercel KV (免费版)
- 10,000 命令/天
- 256MB 存储
- 对于 31 名员工，每天 31 次打卡，完全够用

---

## 访问地址

部署成功后，Vercel 会分配一个 `.vercel.app` 域名，例如：
`https://your-project-name.vercel.app`

可以在 Vercel Dashboard 中配置自定义域名。

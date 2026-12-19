# 四个项目的发布与验收

本地候选版本，尚未发布。Portfolio 是静态 HTML、CSS 和 JavaScript，WebGL 负责流体效果。可以脱离应用、模型和数据库运行。三个应用的网页各自和 API 同源。Docker Compose 运行在单台支持 Docker 的 Linux 主机上。免费资源额度和机型需由服务商确认，AI 文本、视觉和图片计费另算。

## 独立发布 Portfolio

在 karson-portfolio 根目录执行 `sh build.sh`，仅发布 dist。Cloudflare Pages 选择 Git 集成、生产分支 main、构建命令 `sh build.sh`、输出 dist。预览分支确认后再合并。部署失败时恢复前一个正式版本。请勿把整个仓库作为站点根目录。ops 目录、配置、密钥与个人工作资料均不应出现在 dist。

## 三个应用

使用当前文件夹布局，或把 BLOG_DIR、ARCANA_DIR 和 LARDER_DIR 设成三个仓库的绝对路径。构建脚本使用当前检出目录中的文件，包含已审阅的未提交修改。独立主机应使用相同的提交版本。Pinkbook 目前在 improve/journal-discovery 分支。推送前要带上两份依赖锁、容器配置和 Larder 的 scripts/web-catalogue.mjs。移除无关本机文件对发布包的影响。

| 应用 | 前端 | API | 持久数据 |
| --- | --- | --- | --- |
| Pinkbook | SvelteKit 静态输出 | Express | journal 保存 SQLite，uploads 保存图片 |
| ArcanaVerse | React 与 Vite | ASP.NET Core 10 | readings 保存 SQLite 及限额。SQL Server 属于可选路径，未做本轮验收 |
| Larder | React Native 与 Expo Web | ASP.NET Core 10 | PostgreSQL 16、封面、限额和受保护的访客会话密钥 |

建议 Node.js 22 LTS、Docker Compose v2 和足够的构建空间。以下命令在 karson-portfolio/ops 运行。只在预定的服务器上执行启动步骤，公网域名事先配置 DNS，放行 80 和 443，数据库端口保持内部可见。控制台和内网地址均不作为公网网址。

1. 首次运行 `sh init-env.sh`，填写 .env 中三个不含协议和端口的域名。密钥由本机随机生成，绝不提交 .env 或 secrets。备份 .env，尤其已有 PostgreSQL 卷时不要重新生成密码。固定子网为 172.28.84.0/24，代理独占 .254。与已有网络冲突时同时更改 Compose 中子网、代理地址和两处 TrustedProxy。
2. 如需 Google 身份验证，ArcanaVerse 在 Firebase 开启邮件密码及 Google，加入正式域名，填写 VITE_FIREBASE_*。把管理员凭据挂到 secrets/firebase.json，仅让运行用户可读。Larder 分别填写 GOOGLE_CLIENT_ID 和 GOOGLE_IOS_ID，并配置 Google 登录回调。客户端 ID 可以公开，服务端私钥不得进入前端。未配置时可使用独立访客流程。
3. 两个服务分别设置 ARCANA_AI_KEY、LARDER_AI_KEY。缺少时不发出推理请求。启用前在服务商处确认模型、视觉能力及余额上限。配额为单实例按 UTC 日期限制的请求次数，不是精确的货币预算，也不保护其他使用同一密钥的服务。按项目设置上游限额，关掉自动充值。未核实预算先留空。
4. 执行 `sh build-web.sh`，三套网页生成在 sites，初始菜单在 catalogue.json。确认 `docker compose config -q` 成功，执行 `docker compose up -d --build`。启动后用 `docker compose ps` 和 `sh check.sh` 查看服务。首次初始化 PostgreSQL 包括 pg_trgm。仅对新建的专用库初始化，已有数据库先备份并评估结构变更。
5. 本机预演设置 BIND_IP=127.0.0.1、HTTP_PORT=19580、HTTPS_PORT=19543、ORIGIN_SUFFIX=:19543，分别设置 blog.localhost、arcana.localhost、larder.localhost。Caddy 给 localhost 使用本地证书，仅在隔离测试客户端中信任。公网使用正常证书，ORIGIN_SUFFIX 留空。公开时切勿沿用测试密钥或测试用户数据。

## 复测与更新

- 每次更新先在预演环境运行 `sh build-web.sh`。测试后再使用相同版本构建部署。变更域名、登录配置或静态变量须重建对应前端。Caddyfile 变化要重载代理。保留上个发布目录和镜像标签，避免回滚时依赖临时缓存。
- 测试账号分两个浏览器上下文。Pinkbook 注册、登录、发文、评论、修改个人资料，检查另一位访客不能改作者内容。ArcanaVerse 访客登录、资料、牌库、桌面和触屏操作、断流提示。Larder 进入推荐页、切换周计划、购物清单、账户和 AI 厨房，第二个访客看不到第一个清单。账户资料、收藏和部分计划仍会使用浏览器本机存储，清站点数据会丢失本机内容。
- 默认每日 Larder 小请求 25 次、大请求 5 次、合计全站 200 次，图片每 IP 6 次、全站 20 次。塔罗解读每 IP 10 次，全站 200 次。普通每日运势不计付费解读。用独立测试环境把 LARDER_DAILY、COVERS_DAILY、ARCANA_DAILY 设为 0 并提供占位测试键，三条生成路径应返回 429。请勿对生产站执行压力测试。
- 生产食谱 URL 只接受允许列表中的 HTTPS 网站，不跟随跳转。支持 Allrecipes、Food.com、BBC Good Food、RecipeTin Eats、Simply Recipes、Serious Eats 的 www 地址。其他站点需单独审查。网页启动不再依赖原生文件系统路径。首屏提供精选菜单，完整数据按编号分为 64 份，原生客户端保留原数据。
- 定期备份 PostgreSQL、两个 SQLite 库、上传图片、封面和会话密钥。将备份复制到异地并定期恢复演练。不要对长期数据使用 docker compose down -v。代码回滚并不恢复数据库。单机 SQLite 版本仅在建库时初始化，升级表结构需要单独的数据库迁移方案。
- 本次验收不含真实 OAuth 授权、真实付费模型返回、iOS 真机、跨地域网络、并发负载及公网 DNS。iOS 的 JS 与资源导出不能替代原生编译或真机验收。公网前确认 API 计费、素材许可和隐私说明。

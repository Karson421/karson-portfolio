# 四个项目的发布与验收

作品集使用 GitHub Pages，三个应用使用 Azure 虚拟机。Portfolio 是静态 HTML、CSS 和 JavaScript，WebGL 负责流体效果。可以脱离应用、模型和数据库运行。三个应用的网页各自和 API 同源。Docker Compose 运行在单台支持 Docker 的 Linux 主机上。免费资源额度和机型需由服务商确认，AI 文本、视觉和图片计费另算。

## 独立发布 Portfolio

在 karson-portfolio 根目录执行 `sh build.sh`，仅发布 dist。推送到 main 后，GitHub Actions 自动构建并发布 dist。预览分支确认后再合并。部署失败时恢复前一个正式版本。请勿把整个仓库作为站点根目录。ops 目录、配置、密钥与个人工作资料均不应出现在 dist。

## 三个应用

默认四个仓库在同一级目录，分别为 karson-portfolio、blog-showcase、arcanaverse-showcase、larder-showcase。其他布局可配置 BLOG_DIR、ARCANA_DIR 和 LARDER_DIR 的绝对路径。构建前核对各自的 main 提交及本地改动。

| 应用 | 前端 | API | 持久数据 |
| --- | --- | --- | --- |
| Pinkbook | SvelteKit 静态输出 | Express | journal 保存 SQLite，uploads 保存图片 |
| ArcanaVerse | React 与 Vite | ASP.NET Core 10 | readings 保存 SQLite 及限额。SQL Server 属于可选路径，未做本轮验收 |
| Tavöla | React Native 与 Expo Web | ASP.NET Core 10 | PostgreSQL 16、封面、限额和受保护的访客会话密钥 |

建议 Node.js 22 LTS、Docker Compose v2 和足够的构建空间。以下命令在 karson-portfolio/ops 运行。只在预定的服务器上执行启动步骤，公网域名事先配置 DNS，放行 80 和 443，数据库端口保持内部可见。控制台和内网地址均不作为公网网址。

1. 首次运行 `sh init-env.sh`，填写 .env 中三个不含协议和端口的域名。密钥由本机随机生成，绝不提交 .env 或 secrets。备份 .env，尤其已有 PostgreSQL 卷时不要重新生成密码。固定子网为 172.28.84.0/24，代理独占 .254。与已有网络冲突时同时更改 Compose 中子网、代理地址和两处 TrustedProxy。
2. 如需 Google 身份验证，ArcanaVerse 在 Firebase 开启邮件密码及 Google，加入正式域名，填写 VITE_FIREBASE_*。把管理员凭据挂到 secrets/firebase.json，仅让运行用户可读。Tavöla 分别填写 GOOGLE_CLIENT_ID 和 GOOGLE_IOS_ID，并配置 Google 登录回调。客户端 ID 可以公开，服务端私钥不得进入前端。未配置时可使用独立访客流程。
3. 两个服务分别设置 ARCANA_AI_KEY、LARDER_AI_KEY。缺少时不发出推理请求。启用前在服务商处确认模型、视觉能力及余额上限。配额为单实例按 UTC 日期限制的请求次数，不是精确的货币预算，也不保护其他使用同一密钥的服务。按项目设置上游限额，关掉自动充值。未核实预算先留空。
4. 执行 `sh build-web.sh`，三套网页生成在 sites，初始菜单在 catalogue.json。确认 `docker compose config -q` 成功，执行 `docker compose up -d --build`。启动后用 `docker compose ps` 和 `sh check.sh` 查看服务。首次初始化 PostgreSQL 包括 pg_trgm。仅对新建的专用库初始化，已有数据库先备份并评估结构变更。
5. 本机预演设置 BIND_IP=127.0.0.1、HTTP_PORT=19580、HTTPS_PORT=19543、ORIGIN_SUFFIX=:19543，分别设置 blog.localhost、arcana.localhost、larder.localhost。Caddy 给 localhost 使用本地证书，仅在隔离测试客户端中信任。公网使用正常证书，ORIGIN_SUFFIX 留空。公开时切勿沿用测试密钥或测试用户数据。

## 复测与更新

- 每次更新先在预演环境运行 `sh build-web.sh`。测试后再使用相同版本构建部署。变更域名、登录配置或静态变量须重建对应前端。Caddyfile 变化要重载代理。保留上个发布目录和镜像标签，避免回滚时依赖临时缓存。
- 测试账号分两个浏览器上下文。Pinkbook 注册、登录、发文、评论、修改个人资料，检查另一位访客不能改作者内容。ArcanaVerse 访客登录、资料、牌库、桌面和触屏操作、断流提示。Tavöla 进入推荐页、切换周计划、购物清单、账户和 AI 厨房，第二个访客看不到第一个清单。账户资料、收藏和部分计划仍会使用浏览器本机存储，清站点数据会丢失本机内容。
- 默认每日 Tavöla 小请求 25 次、大请求 5 次、合计全站 200 次，图片每 IP 6 次、全站 20 次。塔罗解读每 IP 10 次，全站 200 次。普通每日运势不计付费解读。用独立测试环境把 LARDER_DAILY、COVERS_DAILY、ARCANA_DAILY 设为 0 并提供占位测试键，三条生成路径应返回 429。请勿对生产站执行压力测试。
- 生产食谱 URL 只接受允许列表中的 HTTPS 网站，不跟随跳转。支持 Allrecipes、Food.com、BBC Good Food、RecipeTin Eats、Simply Recipes、Serious Eats 的 www 地址。其他站点需单独审查。网页启动不再依赖原生文件系统路径。首屏提供精选菜单，完整数据按编号分为 64 份，原生客户端保留原数据。
- 定期备份 PostgreSQL、两个 SQLite 库、上传图片、封面和会话密钥。将备份复制到异地并定期恢复演练。不要对长期数据使用 docker compose down -v。代码回滚并不恢复数据库。单机 SQLite 版本仅在建库时初始化，升级表结构需要单独的数据库迁移方案。
- 本次验收不含真实 OAuth 授权、真实付费模型返回、iOS 真机、跨地域网络、并发负载及公网 DNS。iOS 的 JS 与资源导出不能替代原生编译或真机验收。公网前确认 API 计费、素材许可和隐私说明。

## 推送到 main 后自动更新

推送到 main 是唯一需要的发布动作，不需要登录服务器手工构建。

- Portfolio：`.github/workflows/pages.yml` 执行 `sh build.sh` 并发布 dist 到 GitHub Pages。ops 目录不会进入 dist。
- 三个应用：`.github/workflows/azure.yml` 先在 ARM64 运行器测试、构建前端并打包镜像与静态文件，再创建临时预发布 `azure-<run_id>-<attempt>`。服务器上的 `ks-deploy.timer` 每 5 分钟触发 `ks-deploy.service` 运行 `/usr/local/lib/ks-update.py`，校验运行记录、main 提交和文件摘要后安装。健康检查通过才切换站点并写入 `sites/<目录>/deployed.txt`，工作流确认后删除临时发布。
- 上线后核对：
  ```sh
  curl -fsS https://arcanaverse-20-89-97-249.sslip.io/deployed.txt
  curl -fsS https://pinkbook-20-89-97-249.sslip.io/deployed.txt
  curl -fsS https://tavola-20-89-97-249.sslip.io/deployed.txt
  curl -fsS https://arcanaverse-20-89-97-249.sslip.io/healthz
  gh run list -R Karson421/arcanaverse -L 3
  gh run view <run-id> -R Karson421/arcanaverse --log-failed
  ```
  通常 5–6 分钟内完成。只有最新 main 提交会被安装，旧运行会被标记 Superseded。

### 首次安装或重装部署器

`ops/azure/update.py`、`ops/azure/ks-deploy.service` 和 `ops/azure/ks-deploy.timer` 是服务器端的部署器。服务器目录为 `/home/ksadmin/showcase`，运行用户需要能访问 Docker。安装命令（在服务器上执行）：

```sh
# 先把仓库中的 ops/azure/ 三个文件复制到服务器同一目录
sudo install -m 644 update.py /usr/local/lib/ks-update.py
sudo install -m 644 ks-deploy.service ks-deploy.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now ks-deploy.timer
systemctl list-timers ks-deploy.timer
```

### 查看日志

```sh
ssh -i ~/.ssh/ks-azure-demo ksadmin@20.89.97.249
sudo journalctl -u ks-deploy.service -n 80 --no-pager   # 最近一次安装/回滚记录
sudo systemctl status ks-deploy.timer --no-pager        # 下次触发时间
cd /home/ksadmin/showcase
sudo docker compose ps
sudo docker compose logs --tail=100 -f tarot             # 或 blog、larder、web
```

更新脚本失败时会把异常写入 `ks-deploy.service` 日志，工作流的 deploy 任务约 15 分钟后超时失败并清理临时发布。

### 回滚

- 自动：健康检查失败时，脚本会恢复上一版镜像（`<镜像>:previous`）、上一版站点目录和 Tavöla 的上一版 `catalogue.json`。对应目录在 `.rollback/<service>/`。
- 推荐：在 GitHub 上 revert 出错提交并 push 到 main，让正常流水线重新部署。
- 紧急本机回滚（先停掉定时器，避免再次装回坏版本）：
  ```sh
  sudo systemctl stop ks-deploy.timer
  cd /home/ksadmin/showcase
  sudo docker tag karson-showcase-tarot:previous karson-showcase-tarot
  sudo docker compose up -d --no-deps --no-build --force-recreate tarot
  sudo rm -rf sites/arcana && sudo mv .rollback/tarot/site sites/arcana
  # larder 还需恢复 sudo cp .rollback/larder/catalogue.json catalogue.json
  sudo systemctl start ks-deploy.timer
  ```
  之后仍需 revert main 上的坏提交。代码回滚不会回滚数据库；回滚前先确认没有不兼容的数据库结构变更。

# M-LOK 浮雕编辑器 · 网页上传教程

适用文件：[m-lok-relief-editor.html](m-lok-relief-editor.html)

这是一个 **约 2.0 MB 的单文件网页**，STL 基体、LOGO、字体、Three.js 全部已经内嵌，不需要 Node.js、PHP、数据库，也不需要安装任何依赖。上传后就是一个可以分享的网址。

---

## 0. 上传前：先改名

将：

```text
m-lok-relief-editor.html
```

改名为：

```text
index.html
```

原因：大多数网站默认用 `index.html` 作为目录首页。改名后访问网址根目录就能直接打开工具。

建议保留一份原文件备份：

```text
M-LOK网页/
└─ index.html
```

> 不要改成 `index.html.txt`，也不要只上传截图。服务器必须收到真正的 `.html` 文件。

如果不想手动改名，可以直接解压 [M-LOK网页上传包.zip](M-LOK网页上传包.zip)，里面已经放好 `index.html`。上传时把解压后的文件夹拖入托管平台即可。

---

## 方案 A：Netlify Drop（最快，推荐先试）

适合：不想注册服务器、不想配置 DNS、几分钟内拿到网址。

### 步骤

1. 在电脑上新建一个文件夹，例如 `M-LOK网页`。
2. 把改名后的 `index.html` 放进这个文件夹。
3. 打开：

   <https://app.netlify.com/drop>

4. 把 **整个文件夹** 拖进网页中的拖拽区域。
5. 等待上传和部署完成。
6. 页面会给出一个网址，例如：

   ```text
   https://random-name-123456.netlify.app
   ```

7. 点击网址测试。确认能打开后，注册/登录 Netlify，认领这个站点，避免临时站点失效。
8. 想换一个好记的网址：

   `Site configuration → General → Site details → Change site name`

   例如改成：

   ```text
   https://mlok-relief.netlify.app
   ```

### 优点

- 不需要命令行。
- 免费套餐自带 HTTPS。
- 以后更新只需重新拖入新的 `index.html`。

### 注意

- 国内访问 Netlify 的速度因地区而异，可能偏慢。
- 免费子域名足够测试和小范围分享；正式使用可绑定自己的域名。

---

## 方案 B：GitHub Pages（免费、稳定、方便长期维护）

适合：愿意注册 GitHub，想要一个长期免费的静态网址。

### 步骤

1. 注册 GitHub：<https://github.com>
2. 新建一个仓库，例如：

   ```text
   mlok-relief-editor
   ```

   选择 **Public**（免费 Pages 需要公开仓库）。

3. 进入仓库，点击 **Add file → Upload files**。
4. 上传改名后的 `index.html`，放在仓库根目录：

   ```text
   mlok-relief-editor/
   └─ index.html
   ```

5. 点击 **Commit changes**。
6. 进入仓库的 **Settings → Pages**。
7. 在 **Build and deployment** 中设置：

   - Source：`Deploy from a branch`
   - Branch：`main`
   - Folder：`/(root)`

8. 点击 **Save**，等待 1–2 分钟。
9. 访问：

   ```text
   https://你的用户名.github.io/mlok-relief-editor/
   ```

### 更新方法

重新上传/提交新的 `index.html`，等待 Pages 自动重新部署即可。

### 注意

- GitHub 在国内的访问稳定性不固定；如果主要给国内用户使用，建议看方案 D。
- 仓库是公开的，任何人都能查看这个 HTML 文件；但工具本身不收集用户数据。

---

## 方案 C：Cloudflare Pages（不接 GitHub 也能直接上传）

适合：想要比 Netlify 更稳的海外静态托管，或者 GitHub 访问不稳定。

### 步骤

1. 注册/登录：<https://dash.cloudflare.com/>
2. 进入 **Workers & Pages**。
3. 点击 **Create → Pages → Upload assets**。
4. 输入项目名，例如 `mlok-relief`。
5. 把包含 `index.html` 的文件夹拖进去（或上传 zip）。
6. 点击 **Deploy**。
7. 得到网址：

   ```text
   https://mlok-relief.pages.dev
   ```

8. 需要自定义域名时，在项目里进入 **Custom domains** 添加。

### 注意

- 免费套餐带 HTTPS。
- 国内访问速度同样取决于线路。

---

## 方案 D：上传到自己已有的网站 / 虚拟主机

适合：你已经有域名、虚拟主机、FTP 或宝塔面板。

### 推荐目录结构

不要把工具直接覆盖网站首页，建议放在子目录：

```text
public_html/
├─ index.html          ← 你原来的网站首页，不要覆盖
└─ mlok/
   └─ index.html       ← 本工具
```

上传后访问：

```text
https://你的域名.com/mlok/
```

### 用 FTP 上传

1. 从主机商获取 FTP 信息：

   - 主机地址
   - 用户名
   - 密码
   - 端口（通常是 21）

2. 使用 FileZilla 等 FTP 工具连接。
3. 进入网站根目录，通常是：

   ```text
   public_html
   www
   htdocs
   ```

4. 新建 `mlok` 文件夹。
5. 上传 `index.html` 到 `mlok` 文件夹。
6. 文件权限一般设为：

   - 文件：`644`
   - 文件夹：`755`

7. 浏览器访问：

   ```text
   https://你的域名.com/mlok/
   ```

### 用宝塔面板 / 主机文件管理器

1. 进入“文件”管理。
2. 打开网站根目录。
3. 新建 `mlok` 目录。
4. 上传 `index.html`。
5. 访问 `/mlok/`。

### WordPress 用户注意

不要把 HTML 文件传到 WordPress 的“媒体库”里再打开。媒体库通常会把它当附件，而不是网页。

正确做法：

- 通过主机文件管理器/FTP 上传到独立子目录；或
- 用子域名单独放这个工具。

如果要在 WordPress 页面里嵌入，可以用 iframe：

```html
<iframe
  src="https://你的域名.com/mlok/"
  style="width:100%;height:90vh;border:0;"
  title="M-LOK 浮雕编辑器"
></iframe>
```

---

## 方案 E：国内访问优先（腾讯云 COS / 阿里云 OSS）

如果主要用户在国内，免费海外平台可能慢。此时可以用国内对象存储的“静态网站托管”。

### 腾讯云 COS 大致流程

1. 登录腾讯云，进入 **对象存储 COS**。
2. 新建存储桶，地域可选 **中国香港** 或新加坡（便于先测试，不涉及大陆备案）。
3. 上传 `index.html`。
4. 在桶设置中开启 **静态网站**，索引文档填 `index.html`。
5. 确保文件的 `Content-Type` 是：

   ```text
   text/html; charset=utf-8
   ```

6. 使用默认访问域名测试。
7. 如果默认域名打开变成“下载文件”，绑定自定义域名并开启 HTTPS。
8. 如果使用中国大陆地域和大陆域名，需要按国内要求完成 **ICP 备案**。

### 阿里云 OSS 大致流程

与腾讯云 COS 类似：

1. 创建 Bucket。
2. 上传 `index.html`。
3. 开启静态网站托管，默认首页设为 `index.html`。
4. 设置 `Content-Type: text/html; charset=utf-8`。
5. 默认域名若强制下载，绑定自定义域名并配置 HTTPS。
6. 大陆节点 + 大陆域名需要备案。

> 对象存储控制台经常调整，具体按钮名称以你看到的控制台为准。核心只有三件事：上传 `index.html`、开启静态网站、保证 `.html` 以网页方式返回。

---

## 绑定自己的域名

无论用 Netlify、Cloudflare Pages、GitHub Pages 还是对象存储，绑定域名通常是：

1. 在托管平台添加自定义域名。
2. 到域名服务商添加 DNS 记录：

   - `www` → CNAME → 平台给的地址
   - 根域名 → A 记录或平台要求的别名记录

3. 等待 DNS 生效（几分钟到几小时）。
4. 在平台开启 HTTPS/SSL。

### 国内域名特别注意

如果网站服务器在中国大陆，使用自己的域名通常需要 **ICP 备案**。没有备案时：

- 可以先用平台提供的免费子域名测试；
- 或使用香港/海外节点；
- 正式对国内公开运营前，按服务商要求完成备案。

---

## 上传后测试清单

打开网址后，按下面顺序检查：

- [ ] 页面能正常打开，不是显示 HTML 源代码。
- [ ] 顶部显示“护木浮雕盖板编辑器”。
- [ ] 二维画布能显示护木片和图案。
- [ ] 右侧三维预览能正常出现模型。
- [ ] 拖动图案、切换 02/03/04 长度正常。
- [ ] 修改凸起高度/下凹深度后，总高度数字变化。
- [ ] “反转凸起”开关能正常切换。
- [ ] 能导出 STL 文件。
- [ ] 手机宽度下页面能正常上下滚动。

### 首次加载会稍慢

默认精度是 **0.020 mm**，默认示例会生成约 **136 万三角面**。首次打开等待几秒是正常的，不要误以为页面卡死。

如果电脑配置较低，可以把“浮雕精度”往右调粗一些，例如 `0.10–0.15 mm`，操作会更流畅。

---

## 常见问题

### 1. 打开后显示 404

检查：

- 文件名是否正好是 `index.html`；
- 是否上传到了正确的目录；
- 访问路径是否带了子目录，例如 `/mlok/`；
- 大小写是否一致（Linux 服务器区分大小写）。

### 2. 浏览器直接显示一堆 HTML 代码

服务器的 MIME 类型错了，把 `.html` 当成了纯文本。

需要在主机面板或对象存储中设置：

```text
Content-Type: text/html; charset=utf-8
```

### 3. 打开后变成下载文件

服务器返回了“附件下载”头。常见于对象存储默认域名。

解决：

- 绑定自定义域名后访问；或
- 在主机/对象存储中取消强制下载，设置正确的 `Content-Type`。

### 4. 三维预览空白 / 黑屏

可能原因：

- 浏览器禁用了 WebGL；
- 显卡驱动/硬件加速异常；
- 内存不足。

建议：

- 用最新版 Chrome 或 Edge；
- 打开浏览器“硬件加速”；
- 降低浮雕精度；
- 换一台电脑测试。

### 5. 改了文件，但打开还是旧版本

浏览器缓存。尝试：

- `Ctrl + F5` 强制刷新；
- 无痕窗口打开；
- 在 Netlify/Cloudflare/CDN 后台清除缓存。

### 6. 手机打开很慢

默认 0.02 mm 精度会生成很大的网格。手机端可以把精度调到 `0.10 mm` 左右再使用。

### 7. 导出的 STL 很大

高精度 + 大面积时，STL 可能达到几十 MB。默认示例在 120 mm 长度下约 **65 MB**，这是正常的。导出时耐心等待，不要连续点击按钮。

### 8. 图片会不会被上传到服务器？

不会。图片只在浏览器本地处理，工具没有后端接口，也不会把图片发送到任何服务器。托管平台只负责提供这个 HTML 页面。

---

## 更新和备份

### 更新网页

1. 保留原文件备份。
2. 用新的 `index.html` 替换服务器上的旧文件。
3. 强制刷新或清 CDN 缓存。

### 建议的备份命名

```text
m-lok-relief-editor_2026-12-11.html
m-lok-relief-editor_2026-12-20.html
```

不要直接编辑文件里的 Base64 资源，否则容易破坏 STL、字体或 LOGO。

---

## 最短路径（只想尽快上线）

1. 把 `m-lok-relief-editor.html` 改名为 `index.html`。
2. 放进一个空文件夹。
3. 打开 <https://app.netlify.com/drop>。
4. 把文件夹拖进去。
5. 拿到 `https://xxx.netlify.app` 网址，注册认领，完成。

---

## 成本参考

- **Netlify / Cloudflare Pages / GitHub Pages**：免费套餐通常足够个人工具页。
- **自定义域名**：按年付费，通常几十元到一百多元/年。
- **国内对象存储**：按存储和流量计费，小工具页面成本通常很低。
- **ICP 备案**：国内服务器 + 国内域名时需要，免费但需时间。

---

## 最后建议

- 只是给客户/朋友临时看：**Netlify Drop**。
- 想长期免费维护：**GitHub Pages** 或 **Cloudflare Pages**。
- 已有官网：上传到 `/mlok/` 子目录，不要覆盖首页。
- 主要面向国内且要求速度：**国内虚拟主机/对象存储 + 已备案域名**。

祝上传顺利。

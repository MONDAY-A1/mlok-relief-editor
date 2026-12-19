# MONDAY STU · M-LOK 护木浮雕盖板编辑器

> [!WARNING]
> **AI 辅助开发 · 风险与责任声明**
>
> 本项目的代码、界面文案和文档由 AI 辅助生成和修改。作者精力和能力有限，无法承诺后续维护、修复问题或提供技术支持，也无法保证程序输出（浮雕网格、三维预览、导出的 STL）准确、完整、可打印或适合特定用途。
>
> 请在打印或实际使用前自行验证：导出尺寸与基体、安装孔位是否匹配；网格是否存在破面、自相交或悬空结构；最小壁厚、公差和装配余量是否满足你的打印机、材料与工况。请先在切片软件中检查，必要时先打印小样。
>
> 本工具面向装饰性盖板的建模与 3D 打印，不是武器、承力件或安全关键部件的设计/验证工具。涉及真实枪械、受管制物品或其他敏感用途时，请自行确认并遵守所在国家/地区的法律法规。
>
> 在适用法律允许的范围内，作者不对使用、修改、分发本项目或其输出所产生的任何直接或间接损失承担责任。**使用即表示理解并自担风险。**

**在线使用（GitHub Pages）：** <https://monday-a1.github.io/mlok-relief-editor/>

![界面预览](preview.png)

## 这是什么

这是一个**单文件、纯前端**的护木浮雕盖板编辑器：STL 基体、LOGO、字体和 Three.js 全部内嵌在一个 HTML 里，不需要安装依赖或运行服务器。它用于给 M-LOK 盖板添加图片浮雕，并导出可交给切片软件的 STL。

## 功能

- **基体**：M-LOK 盖板 02 / 03 / 04 三种长度（80 / 120 / 160 mm），支持中央框与全顶面两种浮雕范围。
- **二维排版**：图层管理、拖动/缩放、0°/90° 旋转、矩形/椭圆屏蔽区；安装孔自动避让。
- **图像处理**：支持 PNG / JPG / WEBP / GIF / BMP / SVG；提供素线画与灰度分层两种生成方式；内置等高线、编织碳纹、锻造流纹预设。
- **浮雕参数**：凸起高度、下凹深度、反转凸起、图案宽度、位置与方向；浮雕精度 0.02–0.40 mm 可调。
- **三维预览**：使用 Three.js 实时显示成品（需要浏览器启用 WebGL）。
- **导出**：二进制 STL。
- **隐私**：图片与几何计算全部在浏览器本地完成，页面不向后端上传任何数据。

## 使用方法

1. 打开[在线版本](https://monday-a1.github.io/mlok-relief-editor/)，或双击仓库里的 `index.html`。
2. 选择基体长度、浮雕框范围和精度（精度越高，计算越慢、导出的 STL 越大）。
3. 点击或拖入图片，也可以使用示例图案或预设纹理；图片只在本地处理。
4. 调整生成方式、凸起/下凹、位置、宽度、旋转与屏蔽区。
5. 在“三维预览”中确认造型，然后点击右上角“导出 STL”。
6. 将 STL 导入切片软件，核对尺寸、摆放方向与支撑；打印前建议先做尺寸校验件。

> **性能提示**：默认精度 0.020 mm 下可能生成上百万个三角面，首次计算和导出需要等待，STL 可达数十 MB。低配置电脑或手机可先把精度调到 0.10–0.20 mm。三维预览需要 WebGL；不可用时二维编辑与 STL 导出仍然可用。

## 本地构建

需要 Python 3（开发时使用 3.13），不需要安装任何 Python 包。在仓库根目录执行（Windows 上若没有 `python` 命令，可改用 `py build.py`）：

```powershell
python build.py
```

脚本会读取 `src/`、`assets-data.js`、`three.min.js`、`logo_mark_bold.png`、`saira-subset.ttf`，生成两份内容相同的文件：

- `m-lok-relief-editor.html` —— 原始文件名；
- `index.html` —— 供 GitHub Pages / 静态托管作为首页。

请勿直接手改构建产物中内嵌的 Base64 资源；修改 `src/` 后重新构建。

## 目录结构

```text
.
├─ src/
│  ├─ app.js              # 编辑器逻辑
│  ├─ style.css           # 界面样式
│  └─ template.html       # HTML 模板
├─ assets-data.js         # 内嵌基体 STL 等资源
├─ three.min.js           # Three.js r160
├─ logo_mark_bold.png     # LOGO
├─ saira-subset.ttf       # Saira 字体子集
├─ 2/3/4.STL, 2/3/4.STEP  # 基体网格与 CAD 源文件
├─ build.py               # 单文件构建脚本
├─ m-lok-relief-editor.html
├─ index.html             # 构建产物 / GitHub Pages 首页
├─ preview.png
├─ M-LOK网页上传教程.md
└─ M-LOK网页上传包.zip
```

## 网页部署

在线版本托管于 GitHub Pages：<https://monday-a1.github.io/mlok-relief-editor/>，来源为 `main` 分支根目录的 `index.html`。

更新流程：

```powershell
py build.py
git add -A
git commit -m "Update build"
git push
```

推送后等待 Pages 自动重新部署即可。`M-LOK网页上传教程.md` 中还记录了 Netlify Drop、Cloudflare Pages、虚拟主机/对象存储等手动上传方案。

## 已知限制

- 仅导出 STL 三角网格，不生成 STEP 或参数化模型。
- 没有账号、后端、自动保存或工程文件；刷新页面后当前图层与参数会丢失，请先导出 STL。
- 仓库暂未包含自动化测试；修改后请手动回归关键流程（载入图片、排版、三维预览、STL 导出）。
- 安装孔直径/位置与基体尺寸由内嵌基体定义，使用前请与实物或图纸核对。
- 三维预览需要浏览器支持 WebGL。

## 第三方组件与许可

- **Three.js r160** —— MIT License，内嵌于页面。
- **Saira** 字体子集 —— SIL Open Font License 1.1。
- 第三方许可全文内嵌在生成页末尾的 `#third-party-licenses` 脚本块中，请保留。
- 基础几何由仓库中的 `2.STL` / `3.STL` / `4.STL` 衍生；同名 `.STEP` 为对应 CAD 源文件。

本项目自身代码暂未附加 LICENSE 文件。如需复用、再分发或商用，请先确认授权方式。

问题与建议请通过 GitHub Issues 提交；作者不承诺响应时间。

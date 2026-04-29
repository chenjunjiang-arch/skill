# Skill 管理说明

本文档用于管理和说明本仓库中的 skill 分类。新增 skill 时，请先判断它的主要用途，再放入对应分类目录。

## 分类目录

### 01-平台与技能管理

用于存放和 Codex 平台能力、skill 创建、skill 安装、插件创建、OpenAI 官方文档查询相关的 skill。

适合放入：

- `skill-creator`：创建或更新 Codex skill 的指导技能。
- `skill-installer`：安装、列出或管理 Codex skill 的技能。
- `plugin-creator`：创建 Codex 插件目录和插件配置的技能。
- `openai-docs`：查询 OpenAI 产品、API、模型和官方文档的技能。

### 02-浏览器自动化

用于存放浏览器操作、网页测试、网页截图、网页数据提取、表单填写等自动化相关 skill。

适合放入：

- `browser-use`：自动化浏览器交互、网页操作和数据提取的技能。
- `browser-use:browser`：使用 Codex 内置浏览器检查、导航或测试本地页面的技能。

### 03-工程开发规范

用于存放代码编写、代码审查、重构原则、工程实践规范相关 skill。

适合放入：

- `karpathy-guidelines`：用于编码、审查和重构时减少常见错误、保持改动简洁可靠的技能。

### 04-数据标准治理

用于存放数据库规范、数据表规范、字段命名、指标口径、数据分层、血缘关系、数据质量治理相关 skill。

适合放入：

- `database-table-standards`：审查 MySQL、ClickHouse 表结构、字段语义、指标定义、分层设计和数据治理规范的技能。

### 05-业务运营分析

用于存放业务运营、客户投诉、用户评价、售后跟进、复盘报告和运营分析相关 skill。

适合放入：

- `review-complaint-ops`：用于 Amazon 评价处理、重大客诉分析、负面评论跟进和中文复盘报告的技能。

### 06-视觉内容生成

用于存放图片生成、图片编辑、视觉资产制作、贴图、精灵图、产品图或插画生成相关 skill。

适合放入：

- `imagegen`：生成或编辑位图视觉资产的技能。

## 新增 Skill 放置规则

1. 优先根据 skill 的核心用途选择目录。
2. 如果一个 skill 覆盖多个方向，放入它最主要、最常使用的分类。
3. 如果现有分类不合适，可以新增编号目录，并同步更新本文档。
4. 每个分类目录可以保留 `.gitkeep`，用于让 Git 跟踪空目录。

## Skill 标准结构

每个可安装的 skill 建议使用独立文件夹，并至少包含一个 `SKILL.md` 文件。

推荐结构：

```text
分类目录/
└── skill-name/
    ├── SKILL.md
    ├── agents/
    ├── references/
    └── scripts/
```

说明：

- `SKILL.md`：必需文件，用于声明 skill 名称、用途、触发条件和使用说明。
- `agents/`：可选目录，用于存放模型或代理配置。
- `references/`：可选目录，用于存放规范、知识库、模板、示例等参考资料。
- `scripts/`：可选目录，用于存放 skill 执行过程中会调用的脚本。

示例：

```text
04-数据标准治理/
└── database-table-standards/
    ├── SKILL.md
    ├── agents/
    └── references/
```

## 安装到 Codex

Codex 的本地 skill 默认安装目录是：

```text
%USERPROFILE%\.codex\skills
```

如果设置了 `CODEX_HOME` 环境变量，则安装目录是：

```text
%CODEX_HOME%\skills
```

在本仓库根目录执行以下 PowerShell 命令，可以把数据库规范 skill 安装到 Codex：

```powershell
$skillPath = ".\04-数据标准治理\database-table-standards"
$codexSkillHome = if ($env:CODEX_HOME) { Join-Path $env:CODEX_HOME "skills" } else { Join-Path $env:USERPROFILE ".codex\skills" }

New-Item -ItemType Directory -Force -Path $codexSkillHome
Copy-Item -LiteralPath $skillPath -Destination $codexSkillHome -Recurse -Force
```

安装完成后，重启 Codex，让新的 skill 生效。

如果要安装其他 skill，只需要把 `$skillPath` 改成对应 skill 文件夹路径。例如：

```powershell
$skillPath = ".\03-工程开发规范\karpathy-guidelines"
```

## 安装到 Claude Code

Claude Code 支持用户级 skill 和项目级 skill。

用户级 skill 适合所有项目通用，安装目录是：

```text
%USERPROFILE%\.claude\skills
```

项目级 skill 只在当前项目中使用，安装目录是：

```text
项目根目录\.claude\skills
```

### 安装为 Claude Code 用户级 Skill

在本仓库根目录执行以下 PowerShell 命令：

```powershell
$skillPath = ".\04-数据标准治理\database-table-standards"
$claudeUserSkillHome = Join-Path $env:USERPROFILE ".claude\skills"

New-Item -ItemType Directory -Force -Path $claudeUserSkillHome
Copy-Item -LiteralPath $skillPath -Destination $claudeUserSkillHome -Recurse -Force
```

安装完成后，重启 Claude Code，让新的 skill 生效。

### 安装为 Claude Code 项目级 Skill

先进入目标项目根目录，再执行：

```powershell
$skillPath = "D:\PyCode\202604\skills\04-数据标准治理\database-table-standards"
$claudeProjectSkillHome = ".\.claude\skills"

New-Item -ItemType Directory -Force -Path $claudeProjectSkillHome
Copy-Item -LiteralPath $skillPath -Destination $claudeProjectSkillHome -Recurse -Force
```

项目级安装完成后，该 skill 会跟随当前项目生效。团队协作时，可以把 `.claude\skills\database-table-standards` 提交到目标项目仓库中。

## 安装检查

安装后可以检查目标目录中是否存在对应 skill：

```powershell
Get-ChildItem "$env:USERPROFILE\.codex\skills"
Get-ChildItem "$env:USERPROFILE\.claude\skills"
```

确认每个 skill 文件夹中存在 `SKILL.md`：

```powershell
Test-Path "$env:USERPROFILE\.codex\skills\database-table-standards\SKILL.md"
Test-Path "$env:USERPROFILE\.claude\skills\database-table-standards\SKILL.md"
```

如果返回 `True`，说明文件已经复制到正确位置。随后重启对应工具即可使用。

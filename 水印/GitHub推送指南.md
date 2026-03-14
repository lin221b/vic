# GitHub推送指南

## 步骤1：安装Git

### Windows系统安装Git

1. **下载Git安装包**
   - 访问：https://git-scm.com/download/win
   - 点击下载最新版本的Git安装包（.exe文件）

2. **安装Git**
   - 双击下载的安装包
   - 点击"Next"使用默认设置
   - 在"Adjusting your PATH environment"页面，选择"Git from the command line and also from 3rd-party software"
   - 继续点击"Next"直到完成安装
   - 点击"Finish"完成安装

3. **验证安装**
   - 打开新的命令行窗口（PowerShell或CMD）
   - 输入：`git --version`
   - 如果显示版本号（如 `git version 2.45.0`），说明安装成功

## 步骤2：配置Git用户信息

首次使用Git需要配置用户信息：

```bash
git config --global user.name "你的GitHub用户名"
git config --global user.email "你的GitHub邮箱"
```

示例：
```bash
git config --global user.name "zhangsan"
git config --global user.email "zhangsan@example.com"
```

## 步骤3：初始化Git仓库

在项目目录下执行：

```bash
cd c:\Users\Administrator\Desktop\水印
git init
```

## 步骤4：添加文件到Git

```bash
git add .
```

这会添加所有文件到Git暂存区。

## 步骤5：创建初始提交

```bash
git commit -m "初始提交：图片水印添加工具"
```

## 步骤6：创建GitHub仓库

### 创建新仓库

1. **登录GitHub**
   - 访问：https://github.com
   - 登录你的GitHub账号

2. **创建新仓库**
   - 点击右上角的"+"图标
   - 选择"New repository"
   - 填写仓库信息：
     - **Repository name**: `watermark-tool`（或你喜欢的名称）
     - **Description**: `图片水印添加工具 - 批量添加水印、贴纸、马赛克功能`
     - **Public/Private**: 选择Public（公开）或Private（私有）
     - **不要勾选** "Add a README file"
     - **不要勾选** "Add .gitignore"
     - **不要勾选** "Choose a license"
   - 点击"Create repository"创建仓库

3. **获取仓库地址**
   - 创建后会显示仓库地址
   - 复制HTTPS地址（如：`https://github.com/username/watermark-tool.git`）
   - 或复制SSH地址（如：`git@github.com:username/watermark-tool.git`）

## 步骤7：连接到GitHub远程仓库

```bash
git remote add origin https://github.com/你的用户名/watermark-tool.git
```

示例：
```bash
git remote add origin https://github.com/zhangsan/watermark-tool.git
```

## 步骤8：推送到GitHub

### 首次推送

```bash
git branch -M main
git push -u origin main
```

### 如果遇到认证问题

#### 方式1：使用Personal Access Token（推荐）

1. **生成Personal Access Token**
   - 访问：https://github.com/settings/tokens
   - 点击"Generate new token" → "Generate new token (classic)"
   - 勾选权限：
     - `repo`（完整的仓库访问权限）
   - 点击"Generate token"生成
   - 复制生成的token（只显示一次）

2. **使用Token推送**
   - 推送时会提示输入用户名和密码
   - 用户名：你的GitHub用户名
   - 密码：粘贴刚才生成的token

#### 方式2：使用SSH密钥

1. **生成SSH密钥**
   ```bash
   ssh-keygen -t rsa -C "你的邮箱"
   ```

2. **添加SSH密钥到GitHub**
   - 复制公钥内容：`cat ~/.ssh/id_rsa.pub`
   - 访问：https://github.com/settings/keys
   - 点击"New SSH key"
   - 粘贴公钥内容，点击"Add SSH key"

3. **使用SSH地址推送**
   ```bash
   git remote set-url origin git@github.com:username/watermark-tool.git
   git push -u origin main
   ```

## 步骤9：验证推送成功

1. 访问你的GitHub仓库页面
2. 查看所有文件是否已上传
3. 确认项目结构正确

## 常用Git命令

```bash
# 查看状态
git status

# 查看提交历史
git log

# 查看远程仓库
git remote -v

# 拉取最新代码
git pull

# 推送代码
git push

# 创建新分支
git branch <分支名>

# 切换分支
git checkout <分支名>
```

## 后续更新项目

当你修改项目后，推送更新：

```bash
# 查看修改的文件
git status

# 添加修改的文件
git add .

# 提交修改
git commit -m "描述你的修改"

# 推送到GitHub
git push
```

## 常见问题

### Q1: 推送时提示"fatal: remote origin already exists"
**A**: 远程仓库已存在，先删除再添加：
```bash
git remote remove origin
git remote add origin https://github.com/你的用户名/watermark-tool.git
```

### Q2: 推送时提示"fatal: refusing to merge unrelated histories"
**A**: 强制合并历史：
```bash
git pull origin main --allow-unrelated-histories
git push origin main
```

### Q3: 推送时提示"Support for password authentication was removed"
**A**: GitHub不再支持密码认证，使用Personal Access Token：
1. 访问 https://github.com/settings/tokens
2. 生成新的token
3. 使用token代替密码

### Q4: 如何删除GitHub仓库？
**A**:
1. 进入仓库页面
2. 点击"Settings"
3. 滚动到页面底部
4. 点击"Delete this repository"
5. 输入仓库名称确认删除

## 项目分享

推送到GitHub后，你可以：

1. **分享仓库地址**：将仓库链接发送给其他人
2. **克隆项目**：其他人可以通过 `git clone` 下载项目
3. **在线浏览**：直接在GitHub上查看代码
4. **协作开发**：邀请其他人一起开发

## 完成后的效果

- ✅ 项目代码托管在GitHub上
- ✅ 任何人都可以克隆和使用
- ✅ 自动加载水印和贴纸库
- ✅ 版本控制和历史记录
- ✅ 方便协作和分享

## 需要帮助？

- Git官方文档：https://git-scm.com/doc
- GitHub帮助：https://help.github.com
- GitHub快速入门：https://docs.github.com/en/get-started/quickstart

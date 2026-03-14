# Git初始化指南

## 前置条件

系统未检测到Git，请先安装Git。

## 安装Git

### Windows系统

1. **下载Git安装包**
   - 访问 https://git-scm.com/download/win
   - 下载最新版本的Git安装包

2. **安装Git**
   - 双击下载的安装包
   - 使用默认设置，一路点击"Next"
   - 安装完成后重启命令行窗口

3. **验证安装**
   ```bash
   git --version
   ```
   如果显示版本号，说明安装成功。

### macOS系统

```bash
# 使用Homebrew安装
brew install git

# 或下载安装包
# 访问 https://git-scm.com/download/mac
```

### Linux系统

```bash
# Ubuntu/Debian
sudo apt-get install git

# CentOS/RHEL
sudo yum install git

# Fedora
sudo dnf install git
```

## 初始化Git仓库

安装Git后，在项目目录下执行以下命令：

```bash
# 进入项目目录
cd c:\Users\Administrator\Desktop\水印

# 初始化Git仓库
git init

# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "初始提交：图片水印添加工具"

# 添加远程仓库（可选）
git remote add origin <你的仓库地址>

# 推送到远程仓库（可选）
git push -u origin master
```

## 创建远程仓库

### GitHub

1. 访问 https://github.com/new
2. 创建新仓库
3. 复制仓库地址
4. 执行上述Git命令

### GitLab

1. 访问 https://gitlab.com/projects/new
2. 创建新项目
3. 复制项目地址
4. 执行上述Git命令

### Gitee（码云）

1. 访问 https://gitee.com/projects/new
2. 创建新仓库
3. 复制仓库地址
4. 执行上述Git命令

## 常用Git命令

```bash
# 查看状态
git status

# 查看提交历史
git log

# 创建新分支
git branch <分支名>

# 切换分支
git checkout <分支名>

# 合并分支
git merge <分支名>

# 拉取最新代码
git pull

# 推送代码
git push
```

## 注意事项

1. **首次使用Git**：需要配置用户信息
   ```bash
   git config --global user.name "你的名字"
   git config --global user.email "你的邮箱"
   ```

2. **SSH密钥**：如果使用SSH方式连接远程仓库，需要配置SSH密钥
   ```bash
   ssh-keygen -t rsa -C "你的邮箱"
   ```

3. **.gitignore文件**：项目已包含.gitignore文件，会自动忽略不必要的文件

## 项目文件说明

项目已准备好提交到Git，包含以下文件：

- `index.html` - 主页面文件
- `style.css` - 样式文件
- `script.js` - JavaScript逻辑文件（已优化）
- `sy/` - 水印文件夹
- `tz/` - 贴纸文件夹
- `.gitignore` - Git忽略文件配置
- `README.md` - 项目说明文档
- `需求文档.md` - 详细需求文档
- `开发规格文档.md` - 技术实现文档

## 完成后

完成Git初始化和远程仓库配置后，其他人就可以：

1. 克隆项目：`git clone <仓库地址>`
2. 直接使用项目，无需手动配置水印和贴纸库路径
3. 添加新的贴纸到tz文件夹即可自动加载

## 需要帮助？

如果遇到问题，请参考：
- Git官方文档：https://git-scm.com/doc
- GitHub帮助：https://help.github.com
- GitLab帮助：https://docs.gitlab.com

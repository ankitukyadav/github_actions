# Days 1-2: Introduction to GitHub Actions

## 🎯 Learning Goals
- Understand what GitHub Actions are and why they're useful
- Learn YAML basics for writing workflows
- Understand the GitHub Actions ecosystem
- Set up your first repository for GitHub Actions

## 📚 What are GitHub Actions?

GitHub Actions is a CI/CD (Continuous Integration/Continuous Deployment) platform that allows you to automate your software development workflows. You can:

- **Automate testing** when code is pushed
- **Deploy applications** to various environments
- **Perform maintenance tasks** like updating dependencies
- **Respond to events** like issues, pull requests, or releases

## 🏗️ Key Concepts

### 1. Workflows
- YAML files that define automated processes
- Stored in `.github/workflows/` directory
- Triggered by events (push, pull request, schedule, etc.)

### 2. Events
- Actions that trigger workflows
- Examples: `push`, `pull_request`, `schedule`, `workflow_dispatch`

### 3. Jobs
- A set of steps that execute on the same runner
- Can run in parallel or sequentially
- Each job runs in a fresh virtual environment

### 4. Steps
- Individual tasks within a job
- Can run commands or use actions from the marketplace

### 5. Actions
- Reusable units of code
- Can be from GitHub Marketplace or custom-built

### 6. Runners
- Servers that run your workflows
- GitHub provides hosted runners (Ubuntu, Windows, macOS)
- You can also use self-hosted runners

## 📝 YAML Basics for GitHub Actions

YAML (YAML Ain't Markup Language) is used to write GitHub Actions workflows. Here are the basics:

```yaml
# Comments start with #
name: My Workflow Name

# Indentation matters (use spaces, not tabs)
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

# Jobs run in parallel by default
jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Run a command
      run: echo "Hello, World!"
      
    - name: Multi-line command
      run: |
        echo "Line 1"
        echo "Line 2"
        
    # Environment variables
    env:
      MY_VAR: "some value"
```

### YAML Key Rules:
1. **Indentation**: Use 2 spaces (not tabs)
2. **Lists**: Use `-` for list items
3. **Key-value pairs**: Use `:` to separate keys and values
4. **Strings**: Can be quoted or unquoted
5. **Multi-line**: Use `|` for literal blocks, `>` for folded blocks

## 🚀 Your First Repository Setup

### Step 1: Create a New Repository
1. Go to GitHub.com
2. Click "New repository"
3. Name it `github-actions-learning`
4. Make it **public** (to use free GitHub Actions minutes)
5. Initialize with a README

### Step 2: Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/github-actions-learning.git
cd github-actions-learning
```

### Step 3: Create the Workflows Directory
```bash
mkdir -p .github/workflows
```

## 🔍 Understanding the GitHub Actions Interface

Once you have workflows, you can view them in your repository:

1. **Actions Tab**: Shows all workflow runs
2. **Workflow Runs**: Individual executions of your workflows
3. **Jobs**: Individual jobs within a workflow run
4. **Steps**: Individual steps within a job
5. **Logs**: Detailed output from each step

## 💡 Best Practices from Day 1

1. **Use descriptive names** for workflows, jobs, and steps
2. **Comment your YAML** to explain complex logic
3. **Start simple** and gradually add complexity
4. **Use the latest versions** of actions (e.g., `actions/checkout@v4`)
5. **Test workflows** in a separate branch first

## 🎯 Day 1-2 Exercises

### Exercise 1: Repository Setup
1. Create a new public repository called `github-actions-learning`
2. Clone it locally
3. Create the `.github/workflows` directory

### Exercise 2: YAML Practice
Create a file called `yaml-practice.yml` (not in workflows directory) and practice YAML syntax:

```yaml
# Practice YAML file
personal_info:
  name: "Your Name"
  github_username: "your-username"
  learning_goals:
    - "Master GitHub Actions"
    - "Build CI/CD pipelines"
    - "Automate repetitive tasks"

favorite_languages:
  - JavaScript
  - Python
  - Go

project_structure:
  frontend:
    framework: "React"
    testing: "Jest"
  backend:
    language: "Node.js"
    database: "PostgreSQL"
```

### Exercise 3: Explore the Marketplace
1. Visit [GitHub Actions Marketplace](https://github.com/marketplace?type=actions)
2. Browse popular actions like:
   - `actions/checkout`
   - `actions/setup-node`
   - `actions/setup-python`
3. Read their documentation and understand their inputs/outputs

## 📖 Additional Reading

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [YAML Syntax Guide](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Events that trigger workflows](https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows)

## ✅ Day 1-2 Checklist

- [ ] Created a GitHub repository for learning
- [ ] Understood what GitHub Actions are
- [ ] Learned basic YAML syntax
- [ ] Explored the GitHub Actions Marketplace
- [ ] Set up local development environment
- [ ] Ready to create your first workflow tomorrow!

---

**Next**: [Days 3-4: Your First Workflow](../day3-4-first-workflow/README.md)


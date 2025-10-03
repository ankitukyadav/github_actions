# 🚀 Getting Started with GitHub Actions Learning

Welcome to your comprehensive GitHub Actions learning journey! This guide will help you set up everything you need to start learning and practicing GitHub Actions.

## 📋 Prerequisites

Before you begin, make sure you have:

- **GitHub Account**: Free account is sufficient
- **Git**: Installed on your local machine
- **Node.js**: Version 16 or higher (for running examples)
- **Text Editor**: VS Code, Sublime Text, or your preferred editor
- **Terminal/Command Line**: Basic familiarity recommended

## 🎯 Quick Start (5 Minutes)

### Step 1: Fork and Clone This Repository

1. **Fork this repository** to your GitHub account:
   - Click the "Fork" button at the top right of this page
   - This creates your own copy where you can experiment freely

2. **Clone your fork** to your local machine:
   ```bash
   git clone https://github.com/YOUR_USERNAME/github_actions.git
   cd github_actions
   ```

3. **Install dependencies** for the sample projects:
   ```bash
   # Install main project dependencies
   npm install
   
   # Install todo app dependencies
   cd todo-app
   npm install
   cd ..
   ```

### Step 2: Enable GitHub Actions

1. Go to your forked repository on GitHub
2. Click the **"Actions"** tab
3. Click **"I understand my workflows, enable them"**
4. GitHub Actions is now enabled for your repository!

### Step 3: Test Your First Workflow

1. **Make a small change** to trigger a workflow:
   ```bash
   echo "# My GitHub Actions Learning Journey" >> LEARNING_LOG.md
   git add LEARNING_LOG.md
   git commit -m "Start my GitHub Actions learning journey"
   git push origin main
   ```

2. **Watch your workflow run**:
   - Go to the "Actions" tab in your GitHub repository
   - You should see workflows running automatically
   - Click on a workflow run to see detailed logs

🎉 **Congratulations!** You've successfully set up GitHub Actions and run your first workflow!

## 📚 Learning Path

### Week 1: Foundations (Days 1-7)
**Start here if you're new to GitHub Actions**

- **Day 1-2**: [Introduction to GitHub Actions](week1-foundations/day1-2-introduction/README.md)
  - Learn what GitHub Actions are and why they're useful
  - Understand YAML basics and workflow structure
  - Set up your learning environment

- **Day 3-4**: [Your First Workflow](week1-foundations/day3-4-first-workflow/README.md)
  - Create and run your first workflow
  - Understand triggers and events
  - Practice with different event types

- **Day 5-6**: [Jobs and Actions](week1-foundations/day5-6-jobs-and-actions/README.md)
  - Master jobs, steps, and marketplace actions
  - Learn about parallel and sequential execution
  - Work with artifacts and job outputs

- **Day 7**: [Practice Day](week1-foundations/day7-practice/README.md)
  - Build a comprehensive portfolio project
  - Combine all Week 1 concepts
  - Prepare for CI/CD fundamentals

### Week 2: CI/CD Fundamentals (Days 8-14)
**Build robust automation pipelines**

- **Day 8-9**: [CI Setup](week2-cicd/day8-9-ci-setup/README.md)
  - Set up CI for different programming languages
  - Implement caching strategies
  - Add code quality checks

- **Day 10-11**: [Testing Automation](week2-cicd/day10-11-testing/README.md)
  - Comprehensive testing strategies
  - Unit, integration, and E2E testing
  - Performance and security testing

- **Day 12-13**: [Deployment Strategies](week2-cicd/day12-13-deployment/README.md)
  - Multiple deployment patterns
  - Environment management
  - Blue-green and canary deployments

- **Day 14**: [Practice Day](week2-cicd/day14-practice/README.md)
  - Build a complete full-stack application
  - Implement end-to-end CI/CD pipeline
  - Deploy to multiple environments

### Week 3: Advanced Workflows (Days 15-21)
**Master complex automation scenarios**

- **Day 15-16**: [Matrix Builds and Parallel Jobs](week3-advanced/day15-16-matrix-builds/README.md)
- **Day 17-18**: [Custom Actions and Reusable Workflows](week3-advanced/day17-18-custom-actions/README.md)
- **Day 19-20**: [Security and Best Practices](week3-advanced/day19-20-security/README.md)
- **Day 21**: [Practice Day](week3-advanced/day21-practice/README.md)

### Week 4: Real-World Projects (Days 22-30)
**Apply your skills to practical scenarios**

- **Day 22-24**: [Full-Stack Application CI/CD](week4-projects/day22-24-fullstack-cicd/README.md)
- **Day 25-27**: [Documentation and Release Automation](week4-projects/day25-27-docs-releases/README.md)
- **Day 28-29**: [Monitoring and Troubleshooting](week4-projects/day28-29-monitoring/README.md)
- **Day 30**: [Final Project and Portfolio](week4-projects/day30-final-project/README.md)

## 🛠️ Development Setup

### Local Development Environment

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

2. **Run the sample application**:
   ```bash
   # Start the todo app
   cd todo-app
   npm start
   
   # Open http://localhost:3000 in your browser
   ```

3. **Run tests**:
   ```bash
   # Run all tests
   npm test
   
   # Run tests with coverage
   npm test -- --coverage
   
   # Run linting
   npm run lint
   ```

### VS Code Setup (Recommended)

Install these helpful extensions:

```bash
# GitHub Actions extension
code --install-extension github.vscode-github-actions

# YAML support
code --install-extension redhat.vscode-yaml

# Docker support
code --install-extension ms-azuretools.vscode-docker
```

## 🎯 Learning Tips

### 1. **Practice Daily**
- Dedicate at least 30 minutes per day
- Consistency is more important than long sessions
- Build on previous day's learning

### 2. **Experiment Freely**
- GitHub Actions are free for public repositories
- Don't be afraid to break things - that's how you learn
- Try variations of the examples provided

### 3. **Use the Community**
- Join GitHub Discussions
- Ask questions on Stack Overflow
- Share your progress on social media

### 4. **Build Real Projects**
- Apply concepts to your own repositories
- Start with simple automations
- Gradually increase complexity

### 5. **Read the Documentation**
- GitHub's documentation is excellent
- Bookmark the [GitHub Actions docs](https://docs.github.com/en/actions)
- Explore the [Actions Marketplace](https://github.com/marketplace?type=actions)

## 🆓 Free Resources

All examples in this repository use only free services:

- **GitHub Actions**: 2000 minutes/month for private repos (unlimited for public)
- **GitHub Pages**: Free static site hosting
- **Docker Hub**: Free public image hosting
- **Node.js, Python, Java**: Free runtime environments
- **Testing frameworks**: All open source

## 🔧 Troubleshooting

### Common Issues

1. **Workflow not triggering**:
   - Check that workflows are enabled in your repository
   - Verify the trigger conditions in your YAML
   - Ensure you're pushing to the correct branch

2. **YAML syntax errors**:
   - Use a YAML validator
   - Check indentation (use spaces, not tabs)
   - Validate your workflow files

3. **Permission errors**:
   - Check repository permissions
   - Verify GITHUB_TOKEN permissions
   - Review environment protection rules

4. **Workflow runs failing**:
   - Check the workflow logs in the Actions tab
   - Look for error messages in failed steps
   - Verify all required secrets are set

### Getting Help

- **Check the logs**: Always start with the workflow run logs
- **Search issues**: Look for similar problems in GitHub Issues
- **Ask for help**: Use GitHub Discussions or Stack Overflow
- **Read the docs**: GitHub's documentation is comprehensive

## 📊 Progress Tracking

### Week 1 Checklist
- [ ] Set up GitHub Actions in your repository
- [ ] Created your first workflow
- [ ] Understood YAML syntax and structure
- [ ] Worked with different triggers and events
- [ ] Used marketplace actions
- [ ] Built a portfolio project

### Week 2 Checklist
- [ ] Set up CI for multiple languages
- [ ] Implemented comprehensive testing
- [ ] Created deployment pipelines
- [ ] Built a full-stack application with CI/CD

### Week 3 Checklist
- [ ] Used matrix builds and parallel jobs
- [ ] Created custom actions
- [ ] Implemented security best practices
- [ ] Built reusable workflows

### Week 4 Checklist
- [ ] Applied skills to real-world projects
- [ ] Set up monitoring and alerting
- [ ] Created documentation automation
- [ ] Built a comprehensive portfolio

## 🎉 What's Next?

After completing this 30-day journey, you'll be ready to:

- **Automate any software project** with confidence
- **Build complex CI/CD pipelines** for production use
- **Create custom actions** for your specific needs
- **Implement security best practices** in your workflows
- **Troubleshoot and optimize** GitHub Actions workflows
- **Share your knowledge** with the community

## 📞 Support

If you need help or have questions:

1. **Check the documentation** in each day's folder
2. **Look at the example workflows** in `.github/workflows/`
3. **Review the troubleshooting section** above
4. **Open an issue** in this repository for bugs or suggestions
5. **Start a discussion** for general questions

---

**Ready to start your GitHub Actions journey?** 

👉 **Begin with [Day 1-2: Introduction](week1-foundations/day1-2-introduction/README.md)**

Happy learning! 🚀

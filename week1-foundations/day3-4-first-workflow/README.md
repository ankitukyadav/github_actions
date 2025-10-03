# Days 3-4: Your First Workflow

## 🎯 Learning Goals
- Create and run your first GitHub Actions workflow
- Understand workflow triggers and events
- Learn about different types of events
- Practice with basic workflow syntax

## 🚀 Creating Your First Workflow

Let's create a simple "Hello World" workflow that runs when you push code to your repository.

### Step 1: Create the Workflow File

Create a file called `.github/workflows/hello-world.yml`:

```yaml
name: Hello World Workflow

# This workflow runs when code is pushed to main branch
on:
  push:
    branches: [ main ]
  # Also allow manual triggering
  workflow_dispatch:

jobs:
  greet:
    runs-on: ubuntu-latest
    
    steps:
    - name: Say Hello
      run: echo "Hello, GitHub Actions! 🚀"
      
    - name: Show date and time
      run: date
      
    - name: Show system information
      run: |
        echo "Runner OS: ${{ runner.os }}"
        echo "GitHub Actor: ${{ github.actor }}"
        echo "Repository: ${{ github.repository }}"
        echo "Event: ${{ github.event_name }}"
```

### Step 2: Commit and Push

```bash
git add .github/workflows/hello-world.yml
git commit -m "Add first GitHub Actions workflow"
git push origin main
```

### Step 3: Watch It Run!

1. Go to your repository on GitHub
2. Click the "Actions" tab
3. You should see your workflow running!

## 🎪 Understanding Workflow Triggers

GitHub Actions workflows can be triggered by various events:

### 1. Push Events
```yaml
on:
  push:
    branches: [ main, develop ]  # Specific branches
    paths: [ 'src/**' ]          # Only when certain files change
    tags: [ 'v*' ]               # When tags are pushed
```

### 2. Pull Request Events
```yaml
on:
  pull_request:
    branches: [ main ]
    types: [ opened, synchronize, reopened ]
```

### 3. Scheduled Events (Cron)
```yaml
on:
  schedule:
    - cron: '0 9 * * 1'  # Every Monday at 9 AM UTC
```

### 4. Manual Triggers
```yaml
on:
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to deploy to'
        required: true
        default: 'staging'
        type: choice
        options:
        - staging
        - production
```

### 5. Issue and PR Events
```yaml
on:
  issues:
    types: [ opened, closed ]
  pull_request:
    types: [ opened, closed, reopened ]
```

## 🔧 Practical Examples

Let's create several practical workflows to understand different triggers:

### Example 1: Welcome New Contributors

Create `.github/workflows/welcome.yml`:

```yaml
name: Welcome New Contributors

on:
  pull_request:
    types: [ opened ]
  issues:
    types: [ opened ]

jobs:
  welcome:
    runs-on: ubuntu-latest
    
    steps:
    - name: Welcome new contributor
      if: github.event.action == 'opened'
      run: |
        echo "🎉 Welcome to the project!"
        echo "Thank you for your contribution, @${{ github.actor }}!"
        echo "Event type: ${{ github.event_name }}"
```

### Example 2: Scheduled Health Check

Create `.github/workflows/health-check.yml`:

```yaml
name: Daily Health Check

on:
  schedule:
    # Runs every day at 8 AM UTC
    - cron: '0 8 * * *'
  # Allow manual triggering for testing
  workflow_dispatch:

jobs:
  health-check:
    runs-on: ubuntu-latest
    
    steps:
    - name: Check system health
      run: |
        echo "🏥 Running daily health check..."
        echo "Date: $(date)"
        echo "System uptime: $(uptime)"
        echo "Disk usage:"
        df -h
        
    - name: Check internet connectivity
      run: |
        echo "🌐 Testing internet connectivity..."
        ping -c 3 github.com
        
    - name: Health check complete
      run: echo "✅ All systems operational!"
```

### Example 3: Multi-Trigger Workflow

Create `.github/workflows/multi-trigger.yml`:

```yaml
name: Multi-Trigger Demo

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      message:
        description: 'Custom message to display'
        required: false
        default: 'Hello from manual trigger!'

jobs:
  identify-trigger:
    runs-on: ubuntu-latest
    
    steps:
    - name: Identify trigger type
      run: |
        echo "🔍 Workflow triggered by: ${{ github.event_name }}"
        
        if [ "${{ github.event_name }}" == "push" ]; then
          echo "📤 This was triggered by a push to ${{ github.ref }}"
        elif [ "${{ github.event_name }}" == "pull_request" ]; then
          echo "🔀 This was triggered by a pull request"
          echo "PR number: ${{ github.event.number }}"
        elif [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          echo "🖱️ This was triggered manually"
          echo "Custom message: ${{ github.event.inputs.message }}"
        fi
        
    - name: Show actor information
      run: |
        echo "👤 Triggered by: ${{ github.actor }}"
        echo "📁 Repository: ${{ github.repository }}"
        echo "🌿 Branch/Ref: ${{ github.ref }}"
```

## 🧪 Context and Expressions

GitHub Actions provides context information and expressions:

### Common Contexts:
- `github.actor` - The user who triggered the workflow
- `github.repository` - The repository name
- `github.ref` - The branch or tag ref
- `github.sha` - The commit SHA
- `runner.os` - The operating system of the runner

### Example with Contexts:

```yaml
name: Context Demo

on: [push, workflow_dispatch]

jobs:
  show-context:
    runs-on: ubuntu-latest
    
    steps:
    - name: Show GitHub context
      run: |
        echo "🏷️ Repository: ${{ github.repository }}"
        echo "👤 Actor: ${{ github.actor }}"
        echo "🌿 Ref: ${{ github.ref }}"
        echo "📝 SHA: ${{ github.sha }}"
        echo "🎯 Event: ${{ github.event_name }}"
        
    - name: Show runner context
      run: |
        echo "💻 OS: ${{ runner.os }}"
        echo "🏗️ Architecture: ${{ runner.arch }}"
        echo "📂 Temp directory: ${{ runner.temp }}"
```

## 🎯 Day 3-4 Exercises

### Exercise 1: Basic Workflow
1. Create the "Hello World" workflow from above
2. Push it to your repository
3. Watch it run in the Actions tab

### Exercise 2: Manual Trigger
1. Create a workflow with `workflow_dispatch` trigger
2. Add input parameters
3. Trigger it manually from the GitHub UI

### Exercise 3: Scheduled Workflow
1. Create a workflow that runs on a schedule
2. Use a cron expression for every 5 minutes (for testing)
3. **Remember to disable it after testing!**

### Exercise 4: Multi-Event Workflow
1. Create a workflow that responds to both push and pull request events
2. Use conditional logic to handle different event types
3. Test with both a direct push and a pull request

## 🔍 Debugging Your Workflows

### Common Issues:
1. **YAML syntax errors** - Use a YAML validator
2. **Indentation problems** - Use 2 spaces consistently
3. **Wrong trigger configuration** - Check event names and syntax
4. **Context access errors** - Verify context availability

### Debugging Tips:
1. **Add debug steps** to print context information
2. **Use `echo` commands** to trace execution
3. **Check the Actions tab** for detailed logs
4. **Test with manual triggers** first

## 📊 Workflow Status and Badges

You can add status badges to your README:

```markdown
![Hello World Workflow](https://github.com/YOUR_USERNAME/YOUR_REPO/workflows/Hello%20World%20Workflow/badge.svg)
```

## ✅ Day 3-4 Checklist

- [ ] Created and ran your first workflow
- [ ] Understood different trigger types
- [ ] Experimented with manual triggers
- [ ] Used GitHub context in workflows
- [ ] Created workflows with multiple triggers
- [ ] Debugged workflow issues
- [ ] Added workflow status badges

## 🎉 Congratulations!

You've successfully created your first GitHub Actions workflows! You now understand:
- How to write basic YAML workflows
- Different ways to trigger workflows
- How to use GitHub context and expressions
- How to debug and monitor workflows

---

**Next**: [Days 5-6: Jobs and Actions](../day5-6-jobs-and-actions/README.md)


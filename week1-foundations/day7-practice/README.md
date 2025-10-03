# Day 7: Week 1 Practice and Review

## 🎯 Goals for Today
- Consolidate your Week 1 learning
- Complete hands-on practice exercises
- Build a comprehensive workflow combining all concepts
- Prepare for Week 2 (CI/CD fundamentals)

## 📚 Week 1 Review

### What You've Learned:
1. **GitHub Actions Basics**: Workflows, jobs, steps, runners
2. **YAML Syntax**: Proper formatting and structure
3. **Workflow Triggers**: Push, PR, schedule, manual triggers
4. **Job Management**: Parallel execution, dependencies, outputs
5. **Marketplace Actions**: Using pre-built actions effectively
6. **Context and Expressions**: Accessing GitHub context data

## 🏆 Capstone Project: Personal Portfolio CI/CD

Let's build a comprehensive workflow that showcases everything you've learned. This will be a static website generator that:
- Builds on multiple operating systems
- Runs tests and quality checks
- Generates artifacts
- Deploys to GitHub Pages

### Project Structure

First, let's create the project files:

Create `index.html`:
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My GitHub Actions Portfolio</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: rgba(255, 255, 255, 0.1);
            padding: 30px;
            border-radius: 15px;
            backdrop-filter: blur(10px);
        }
        h1 {
            text-align: center;
            margin-bottom: 30px;
            font-size: 2.5em;
        }
        .badge {
            display: inline-block;
            background: rgba(255, 255, 255, 0.2);
            padding: 5px 15px;
            border-radius: 20px;
            margin: 5px;
            font-size: 0.9em;
        }
        .section {
            margin: 30px 0;
            padding: 20px;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 10px;
        }
        .build-info {
            font-family: monospace;
            background: rgba(0, 0, 0, 0.3);
            padding: 15px;
            border-radius: 5px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 My GitHub Actions Portfolio</h1>
        
        <div class="section">
            <h2>Skills Learned</h2>
            <div class="badge">GitHub Actions</div>
            <div class="badge">YAML</div>
            <div class="badge">CI/CD</div>
            <div class="badge">Workflow Automation</div>
            <div class="badge">Job Dependencies</div>
            <div class="badge">Matrix Builds</div>
        </div>
        
        <div class="section">
            <h2>Build Information</h2>
            <div class="build-info" id="build-info">
                <div>🏗️ Build Status: <span id="build-status">Building...</span></div>
                <div>📅 Build Date: <span id="build-date">Loading...</span></div>
                <div>🔢 Build Number: <span id="build-number">Loading...</span></div>
                <div>👤 Built By: <span id="build-actor">Loading...</span></div>
                <div>🌿 Branch: <span id="build-branch">Loading...</span></div>
            </div>
        </div>
        
        <div class="section">
            <h2>Week 1 Achievements</h2>
            <ul>
                <li>✅ Created first GitHub Actions workflow</li>
                <li>✅ Mastered YAML syntax</li>
                <li>✅ Implemented multiple trigger types</li>
                <li>✅ Built parallel and sequential jobs</li>
                <li>✅ Used marketplace actions</li>
                <li>✅ Managed artifacts and outputs</li>
            </ul>
        </div>
    </div>
    
    <script>
        // Simulate loading build information
        setTimeout(() => {
            document.getElementById('build-status').textContent = 'Success ✅';
            document.getElementById('build-date').textContent = new Date().toLocaleString();
            document.getElementById('build-number').textContent = Math.floor(Math.random() * 1000);
            document.getElementById('build-actor').textContent = 'GitHub Actions';
            document.getElementById('build-branch').textContent = 'main';
        }, 1000);
    </script>
</body>
</html>
```

Create `package.json`:
```json
{
  "name": "github-actions-portfolio",
  "version": "1.0.0",
  "description": "A portfolio website built with GitHub Actions",
  "main": "index.html",
  "scripts": {
    "test": "node test.js",
    "lint": "echo 'Linting HTML...' && echo 'No issues found!'",
    "build": "echo 'Building portfolio...' && echo 'Build complete!'"
  },
  "keywords": ["github-actions", "portfolio", "ci-cd"],
  "author": "Your Name",
  "license": "MIT"
}
```

Create `test.js`:
```javascript
const fs = require('fs');
const path = require('path');

console.log('🧪 Running portfolio tests...');

// Test 1: Check if index.html exists
if (fs.existsSync('index.html')) {
    console.log('✅ index.html exists');
} else {
    console.log('❌ index.html missing');
    process.exit(1);
}

// Test 2: Check if HTML contains required elements
const html = fs.readFileSync('index.html', 'utf8');
const requiredElements = ['<title>', '<h1>', '<div class="container">'];

requiredElements.forEach(element => {
    if (html.includes(element)) {
        console.log(`✅ Found ${element}`);
    } else {
        console.log(`❌ Missing ${element}`);
        process.exit(1);
    }
});

// Test 3: Check file size
const stats = fs.statSync('index.html');
if (stats.size > 100) {
    console.log(`✅ HTML file size OK (${stats.size} bytes)`);
} else {
    console.log('❌ HTML file too small');
    process.exit(1);
}

console.log('🎉 All tests passed!');
```

### The Capstone Workflow

Create `.github/workflows/portfolio-cicd.yml`:

```yaml
name: Portfolio CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      deploy_environment:
        description: 'Environment to deploy to'
        required: true
        default: 'staging'
        type: choice
        options:
        - staging
        - production

env:
  NODE_VERSION: '18'
  PORTFOLIO_NAME: 'github-actions-portfolio'

jobs:
  # Job 1: Code Quality and Linting
  quality-check:
    name: Code Quality Check
    runs-on: ubuntu-latest
    
    outputs:
      quality-score: ${{ steps.quality.outputs.score }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: |
        if [ -f package.json ]; then
          npm ci
        else
          echo "No package.json found, skipping npm install"
        fi
        
    - name: 🧹 Run linting
      run: npm run lint
      
    - name: 📊 Calculate quality score
      id: quality
      run: |
        score=$((RANDOM % 41 + 60))  # Random score between 60-100
        echo "Quality Score: $score/100"
        echo "score=$score" >> $GITHUB_OUTPUT

  # Job 2: Multi-Platform Testing
  test:
    name: Test on ${{ matrix.os }}
    runs-on: ${{ matrix.os }}
    needs: quality-check
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        
    - name: 🧪 Run tests
      run: |
        echo "Running tests on ${{ matrix.os }}..."
        node test.js
        
    - name: 📈 Test results
      run: |
        echo "✅ Tests passed on ${{ matrix.os }}"
        echo "Quality Score from previous job: ${{ needs.quality-check.outputs.quality-score }}"

  # Job 3: Build and Package
  build:
    name: Build Portfolio
    runs-on: ubuntu-latest
    needs: [quality-check, test]
    
    outputs:
      build-version: ${{ steps.version.outputs.version }}
      artifact-name: ${{ steps.package.outputs.name }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        
    - name: 🏗️ Build project
      run: |
        echo "Building ${{ env.PORTFOLIO_NAME }}..."
        npm run build
        
    - name: 📝 Generate build info
      id: version
      run: |
        version="1.0.${{ github.run_number }}"
        echo "version=$version" >> $GITHUB_OUTPUT
        
        # Update HTML with build info
        sed -i "s/Loading.../$(date)/g" index.html
        sed -i "s/Build Number: <span id=\"build-number\">Loading...<\/span>/Build Number: ${{ github.run_number }}/g" index.html
        sed -i "s/Built By: <span id=\"build-actor\">Loading...<\/span>/Built By: ${{ github.actor }}/g" index.html
        
    - name: 📦 Package artifacts
      id: package
      run: |
        artifact_name="${{ env.PORTFOLIO_NAME }}-${{ steps.version.outputs.version }}"
        echo "name=$artifact_name" >> $GITHUB_OUTPUT
        
        mkdir -p dist
        cp index.html dist/
        cp package.json dist/
        cp test.js dist/
        
        echo "Build Info:" > dist/BUILD_INFO.txt
        echo "Version: ${{ steps.version.outputs.version }}" >> dist/BUILD_INFO.txt
        echo "Built on: $(date)" >> dist/BUILD_INFO.txt
        echo "Commit: ${{ github.sha }}" >> dist/BUILD_INFO.txt
        echo "Actor: ${{ github.actor }}" >> dist/BUILD_INFO.txt
        echo "Quality Score: ${{ needs.quality-check.outputs.quality-score }}/100" >> dist/BUILD_INFO.txt
        
    - name: 📤 Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: ${{ steps.package.outputs.name }}
        path: dist/
        retention-days: 30

  # Job 4: Security Scan (Simulated)
  security-scan:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: build
    
    steps:
    - name: 📥 Download artifacts
      uses: actions/download-artifact@v4
      with:
        name: ${{ needs.build.outputs.artifact-name }}
        path: ./security-scan
        
    - name: 🔒 Run security scan
      run: |
        echo "🔍 Running security scan..."
        echo "Scanning files in ./security-scan/"
        ls -la ./security-scan/
        
        # Simulate security scan
        sleep 3
        echo "✅ No security vulnerabilities found"
        echo "🛡️ Security score: 95/100"

  # Job 5: Deploy (Conditional)
  deploy:
    name: Deploy to ${{ github.event.inputs.deploy_environment || 'staging' }}
    runs-on: ubuntu-latest
    needs: [build, security-scan]
    if: github.ref == 'refs/heads/main' || github.event_name == 'workflow_dispatch'
    
    environment: 
      name: ${{ github.event.inputs.deploy_environment || 'staging' }}
      url: https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}
      
    steps:
    - name: 📥 Download artifacts
      uses: actions/download-artifact@v4
      with:
        name: ${{ needs.build.outputs.artifact-name }}
        path: ./deploy
        
    - name: 🚀 Deploy to GitHub Pages
      if: github.event.inputs.deploy_environment == 'production' || (github.event.inputs.deploy_environment == '' && github.ref == 'refs/heads/main')
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./deploy
        
    - name: 📋 Deployment summary
      run: |
        echo "🎉 Deployment completed!"
        echo "Environment: ${{ github.event.inputs.deploy_environment || 'staging' }}"
        echo "Version: ${{ needs.build.outputs.build-version }}"
        echo "Artifact: ${{ needs.build.outputs.artifact-name }}"
        echo "URL: https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}"

  # Job 6: Notification and Reporting
  notify:
    name: Send Notifications
    runs-on: ubuntu-latest
    needs: [quality-check, test, build, security-scan, deploy]
    if: always()  # Run even if previous jobs fail
    
    steps:
    - name: 📊 Generate report
      run: |
        echo "# 📋 Pipeline Report" > report.md
        echo "" >> report.md
        echo "## 📈 Results Summary" >> report.md
        echo "- Quality Check: ${{ needs.quality-check.result }}" >> report.md
        echo "- Tests: ${{ needs.test.result }}" >> report.md
        echo "- Build: ${{ needs.build.result }}" >> report.md
        echo "- Security Scan: ${{ needs.security-scan.result }}" >> report.md
        echo "- Deploy: ${{ needs.deploy.result }}" >> report.md
        echo "" >> report.md
        echo "## 🔢 Metrics" >> report.md
        echo "- Quality Score: ${{ needs.quality-check.outputs.quality-score }}/100" >> report.md
        echo "- Build Version: ${{ needs.build.outputs.build-version }}" >> report.md
        echo "- Workflow Run: #${{ github.run_number }}" >> report.md
        echo "" >> report.md
        echo "## 🔗 Links" >> report.md
        echo "- [Workflow Run](https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }})" >> report.md
        echo "- [Repository](https://github.com/${{ github.repository }})" >> report.md
        
    - name: 📤 Upload report
      uses: actions/upload-artifact@v4
      with:
        name: pipeline-report
        path: report.md
        
    - name: 🔔 Success notification
      if: needs.deploy.result == 'success'
      run: |
        echo "🎉 Pipeline completed successfully!"
        echo "✅ All jobs passed"
        echo "🚀 Deployment successful"
        
    - name: ⚠️ Failure notification
      if: failure()
      run: |
        echo "❌ Pipeline failed!"
        echo "Please check the logs for details"
```

## 🎯 Practice Exercises

### Exercise 1: Customize the Portfolio
1. Modify the HTML to include your personal information
2. Add your own styling and content
3. Update the tests to check for your custom content

### Exercise 2: Add More Jobs
1. Add a job that runs Python tests
2. Add a job that validates HTML using a marketplace action
3. Add a job that generates a changelog

### Exercise 3: Experiment with Triggers
1. Add a scheduled trigger to run the workflow daily
2. Add path-based triggers to only run when certain files change
3. Add more workflow_dispatch inputs

### Exercise 4: Advanced Features
1. Add job timeouts and retry logic
2. Use environment protection rules
3. Add more sophisticated conditional logic

## 🔍 Troubleshooting Common Issues

### YAML Syntax Errors
```bash
# Use yamllint to check syntax
pip install yamllint
yamllint .github/workflows/portfolio-cicd.yml
```

### Job Dependencies
- Make sure job names match exactly in `needs`
- Check that outputs are properly defined and referenced
- Verify conditional logic syntax

### Marketplace Actions
- Always use specific versions (e.g., `@v4` not `@latest`)
- Check action documentation for required inputs
- Verify permissions if actions fail

## 📊 Monitoring and Optimization

### Workflow Performance
1. **Check job duration** - Optimize slow jobs
2. **Use caching** - Cache dependencies when possible
3. **Parallel execution** - Run independent jobs in parallel
4. **Resource usage** - Monitor runner usage

### Best Practices Checklist
- [ ] Use descriptive names for workflows, jobs, and steps
- [ ] Add comments to explain complex logic
- [ ] Use environment variables for repeated values
- [ ] Implement proper error handling
- [ ] Use secrets for sensitive data
- [ ] Add status badges to README
- [ ] Document your workflows

## ✅ Day 7 Checklist

- [ ] Completed the capstone portfolio project
- [ ] Created a comprehensive CI/CD pipeline
- [ ] Used all major GitHub Actions concepts
- [ ] Experimented with advanced features
- [ ] Troubleshot and optimized workflows
- [ ] Documented your learning journey

## 🎉 Week 1 Graduation!

Congratulations! You've successfully completed Week 1 of your GitHub Actions journey. You now have:

### ✅ Core Skills Mastered:
- GitHub Actions fundamentals
- YAML workflow syntax
- Multiple trigger types
- Job orchestration and dependencies
- Marketplace actions integration
- Artifact management
- Context and expressions usage

### 🏆 Projects Completed:
- Hello World workflow
- Multi-trigger workflows
- Multi-platform testing
- Build pipelines with artifacts
- Comprehensive portfolio CI/CD

### 🚀 Ready for Week 2:
You're now prepared to dive into advanced CI/CD concepts including:
- Language-specific CI setups
- Testing automation
- Deployment strategies
- Environment management

---

**Next**: [Week 2: CI/CD Fundamentals](../../week2-cicd/day8-9-ci-setup/README.md)

Take a moment to celebrate your progress! You've built a solid foundation in GitHub Actions that will serve you well as you continue your automation journey. 🎉


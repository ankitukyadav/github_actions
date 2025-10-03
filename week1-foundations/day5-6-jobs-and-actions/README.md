# Days 5-6: Jobs and Actions

## 🎯 Learning Goals
- Understand jobs and their relationships
- Learn about job dependencies and parallelism
- Explore the GitHub Actions Marketplace
- Use popular actions in your workflows
- Create workflows with multiple jobs

## 🏗️ Understanding Jobs

Jobs are the building blocks of workflows. Each job:
- Runs on a separate runner (virtual machine)
- Can run in parallel with other jobs (by default)
- Can depend on other jobs
- Has its own set of steps

### Basic Job Structure

```yaml
jobs:
  job-name:
    runs-on: ubuntu-latest  # Required: runner type
    
    steps:
    - name: Step name
      run: echo "Hello from job!"
```

### Available Runners

GitHub provides several hosted runners:

```yaml
runs-on: ubuntu-latest    # Ubuntu (most common)
runs-on: windows-latest   # Windows
runs-on: macos-latest     # macOS
runs-on: ubuntu-20.04     # Specific Ubuntu version
runs-on: windows-2019     # Specific Windows version
```

## 🔗 Job Dependencies and Parallelism

### Parallel Jobs (Default)
```yaml
name: Parallel Jobs Demo

on: [push, workflow_dispatch]

jobs:
  job1:
    runs-on: ubuntu-latest
    steps:
    - name: Job 1 Step
      run: |
        echo "Job 1 starting..."
        sleep 10
        echo "Job 1 complete!"
        
  job2:
    runs-on: ubuntu-latest
    steps:
    - name: Job 2 Step
      run: |
        echo "Job 2 starting..."
        sleep 5
        echo "Job 2 complete!"
        
  job3:
    runs-on: ubuntu-latest
    steps:
    - name: Job 3 Step
      run: |
        echo "Job 3 starting..."
        sleep 15
        echo "Job 3 complete!"
```

### Sequential Jobs with Dependencies
```yaml
name: Sequential Jobs Demo

on: [push, workflow_dispatch]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - name: Build application
      run: |
        echo "🔨 Building application..."
        sleep 5
        echo "✅ Build complete!"
        
  test:
    runs-on: ubuntu-latest
    needs: build  # Wait for build to complete
    steps:
    - name: Run tests
      run: |
        echo "🧪 Running tests..."
        sleep 3
        echo "✅ Tests passed!"
        
  deploy:
    runs-on: ubuntu-latest
    needs: [build, test]  # Wait for both build and test
    steps:
    - name: Deploy application
      run: |
        echo "🚀 Deploying application..."
        sleep 2
        echo "✅ Deployment complete!"
```

## 🛍️ GitHub Actions Marketplace

The [GitHub Actions Marketplace](https://github.com/marketplace?type=actions) contains thousands of pre-built actions.

### Popular Actions:

1. **actions/checkout** - Check out repository code
2. **actions/setup-node** - Set up Node.js environment
3. **actions/setup-python** - Set up Python environment
4. **actions/upload-artifact** - Upload build artifacts
5. **actions/download-artifact** - Download build artifacts

### Using Marketplace Actions

```yaml
steps:
- name: Checkout code
  uses: actions/checkout@v4
  
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '18'
    cache: 'npm'
    
- name: Setup Python
  uses: actions/setup-python@v4
  with:
    python-version: '3.9'
```

## 🔧 Practical Examples

### Example 1: Multi-Language Build Pipeline

Create `.github/workflows/multi-language.yml`:

```yaml
name: Multi-Language Build

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  node-build:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Create package.json
      run: |
        cat > package.json << EOF
        {
          "name": "demo-app",
          "version": "1.0.0",
          "scripts": {
            "test": "echo 'Node.js tests passed!'"
          }
        }
        EOF
        
    - name: Install dependencies
      run: npm install
      
    - name: Run tests
      run: npm test

  python-build:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.9'
        
    - name: Create requirements.txt
      run: echo "requests==2.28.1" > requirements.txt
        
    - name: Install dependencies
      run: |
        python -m pip install --upgrade pip
        pip install -r requirements.txt
        
    - name: Create and run Python script
      run: |
        cat > test_script.py << EOF
        import requests
        print("Python environment is working!")
        print(f"Requests version: {requests.__version__}")
        EOF
        python test_script.py

  java-build:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Java
      uses: actions/setup-java@v4
      with:
        distribution: 'temurin'
        java-version: '11'
        
    - name: Create and compile Java program
      run: |
        cat > HelloWorld.java << EOF
        public class HelloWorld {
            public static void main(String[] args) {
                System.out.println("Hello from Java!");
                System.out.println("Java version: " + System.getProperty("java.version"));
            }
        }
        EOF
        javac HelloWorld.java
        java HelloWorld
```

### Example 2: Build with Artifacts

Create `.github/workflows/build-artifacts.yml`:

```yaml
name: Build with Artifacts

on: [push, workflow_dispatch]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Create build artifacts
      run: |
        mkdir -p build
        echo "Build timestamp: $(date)" > build/build-info.txt
        echo "Git SHA: ${{ github.sha }}" >> build/build-info.txt
        echo "Built by: ${{ github.actor }}" >> build/build-info.txt
        
        # Create a simple HTML file
        cat > build/index.html << EOF
        <!DOCTYPE html>
        <html>
        <head>
            <title>Build Artifact</title>
        </head>
        <body>
            <h1>Build Successful!</h1>
            <p>Built on: $(date)</p>
            <p>Commit: ${{ github.sha }}</p>
        </body>
        </html>
        EOF
        
    - name: Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: build-artifacts
        path: build/
        retention-days: 30

  test:
    runs-on: ubuntu-latest
    needs: build
    
    steps:
    - name: Download build artifacts
      uses: actions/download-artifact@v4
      with:
        name: build-artifacts
        path: ./downloaded-build
        
    - name: Verify artifacts
      run: |
        echo "📦 Downloaded artifacts:"
        ls -la downloaded-build/
        echo ""
        echo "📄 Build info:"
        cat downloaded-build/build-info.txt
        echo ""
        echo "🌐 HTML content:"
        cat downloaded-build/index.html
```

### Example 3: Matrix Strategy for Multiple Environments

Create `.github/workflows/matrix-demo.yml`:

```yaml
name: Matrix Strategy Demo

on: [push, workflow_dispatch]

jobs:
  test-matrix:
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16, 18, 20]
        
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        
    - name: Show environment info
      run: |
        echo "🖥️ OS: ${{ matrix.os }}"
        echo "📦 Node.js: ${{ matrix.node-version }}"
        node --version
        npm --version
        
    - name: Create and run test
      run: |
        cat > test.js << EOF
        console.log('✅ Test running on:');
        console.log('OS: ${{ matrix.os }}');
        console.log('Node.js: ${{ matrix.node-version }}');
        console.log('Platform:', process.platform);
        console.log('Architecture:', process.arch);
        EOF
        node test.js
```

## 🔄 Job Outputs and Sharing Data

### Setting Job Outputs
```yaml
jobs:
  generate-data:
    runs-on: ubuntu-latest
    outputs:
      build-version: ${{ steps.version.outputs.version }}
      build-date: ${{ steps.date.outputs.date }}
      
    steps:
    - name: Generate version
      id: version
      run: echo "version=1.0.${{ github.run_number }}" >> $GITHUB_OUTPUT
      
    - name: Generate date
      id: date
      run: echo "date=$(date +'%Y-%m-%d')" >> $GITHUB_OUTPUT

  use-data:
    runs-on: ubuntu-latest
    needs: generate-data
    
    steps:
    - name: Use generated data
      run: |
        echo "Version: ${{ needs.generate-data.outputs.build-version }}"
        echo "Date: ${{ needs.generate-data.outputs.build-date }}"
```

## 🎯 Day 5-6 Exercises

### Exercise 1: Parallel Jobs
1. Create a workflow with 3 parallel jobs
2. Each job should run on a different OS
3. Add timing to see which completes first

### Exercise 2: Sequential Pipeline
1. Create a build → test → deploy pipeline
2. Use job dependencies with `needs`
3. Make each job output some information

### Exercise 3: Marketplace Actions
1. Create a workflow using at least 3 different marketplace actions
2. Set up multiple programming language environments
3. Use actions to upload and download artifacts

### Exercise 4: Matrix Strategy
1. Create a matrix build for multiple Node.js versions
2. Test on different operating systems
3. Use the matrix values in your steps

## 🛠️ Advanced Job Features

### Conditional Jobs
```yaml
jobs:
  deploy:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
    - name: Deploy to production
      run: echo "Deploying to production..."
```

### Job Timeouts
```yaml
jobs:
  long-running-job:
    runs-on: ubuntu-latest
    timeout-minutes: 30  # Job will be cancelled after 30 minutes
    steps:
    - name: Long running task
      run: sleep 60
```

### Environment Variables
```yaml
jobs:
  job-with-env:
    runs-on: ubuntu-latest
    env:
      NODE_ENV: production
      API_URL: https://api.example.com
      
    steps:
    - name: Use environment variables
      run: |
        echo "Environment: $NODE_ENV"
        echo "API URL: $API_URL"
```

## ✅ Day 5-6 Checklist

- [ ] Created workflows with multiple jobs
- [ ] Understood job parallelism and dependencies
- [ ] Used popular actions from the marketplace
- [ ] Implemented matrix strategies
- [ ] Worked with job outputs and artifacts
- [ ] Experimented with conditional jobs
- [ ] Set up multi-language environments

## 🎉 Week 1 Complete!

Congratulations! You've completed Week 1 and now understand:
- GitHub Actions fundamentals
- YAML workflow syntax
- Workflow triggers and events
- Jobs, steps, and marketplace actions
- Parallel and sequential job execution
- Artifact management and job outputs

You're ready to move on to CI/CD fundamentals in Week 2!

---

**Next**: [Week 1 Practice Day](../day7-practice/README.md)


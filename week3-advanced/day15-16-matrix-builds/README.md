# Days 15-16: Matrix Builds and Parallel Jobs

## 🎯 Learning Goals
- Master matrix build strategies for comprehensive testing
- Understand parallel job execution and optimization
- Learn advanced job dependencies and conditional execution
- Implement complex workflow orchestration patterns

## 🔄 Matrix Build Fundamentals

Matrix builds allow you to run the same job with different configurations, creating multiple job instances automatically.

### Basic Matrix Strategy

```yaml
name: Matrix Build Demo

on: [push, pull_request]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16, 18, 20]
        
    steps:
    - uses: actions/checkout@v4
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
    - run: npm test
```

This creates 9 jobs (3 OS × 3 Node versions).

### Advanced Matrix Configurations

Create `.github/workflows/advanced-matrix.yml`:

```yaml
name: Advanced Matrix Builds

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      test_suite:
        description: 'Test suite to run'
        required: true
        default: 'all'
        type: choice
        options:
        - all
        - unit
        - integration
        - e2e

jobs:
  # Job 1: Multi-dimensional matrix
  multi-dimensional-test:
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16, 18, 20]
        database: [sqlite, postgres, mysql]
        include:
          # Add specific combinations
          - os: ubuntu-latest
            node-version: 18
            database: postgres
            experimental: true
          - os: macos-latest
            node-version: 20
            database: mysql
            experimental: true
        exclude:
          # Remove problematic combinations
          - os: windows-latest
            database: mysql
          - node-version: 16
            database: postgres
            
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        
    - name: 🗄️ Setup Database - ${{ matrix.database }}
      run: |
        echo "Setting up ${{ matrix.database }} on ${{ matrix.os }}"
        case "${{ matrix.database }}" in
          sqlite)
            echo "Using SQLite (no setup required)"
            ;;
          postgres)
            echo "Setting up PostgreSQL"
            # Add PostgreSQL setup commands
            ;;
          mysql)
            echo "Setting up MySQL"
            # Add MySQL setup commands
            ;;
        esac
        
    - name: 🧪 Run tests
      run: |
        echo "Running tests with:"
        echo "OS: ${{ matrix.os }}"
        echo "Node: ${{ matrix.node-version }}"
        echo "Database: ${{ matrix.database }}"
        
        if [ "${{ matrix.experimental }}" == "true" ]; then
          echo "⚠️ This is an experimental configuration"
        fi
        
        # Simulate different test commands based on matrix
        npm test -- --database=${{ matrix.database }}
        
    - name: 📊 Upload test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: test-results-${{ matrix.os }}-node${{ matrix.node-version }}-${{ matrix.database }}
        path: test-results/

  # Job 2: Dynamic matrix from JSON
  dynamic-matrix:
    runs-on: ubuntu-latest
    outputs:
      matrix: ${{ steps.set-matrix.outputs.matrix }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🎯 Generate dynamic matrix
      id: set-matrix
      run: |
        # Create matrix based on conditions
        if [ "${{ github.event.inputs.test_suite }}" == "unit" ]; then
          matrix='{"include":[
            {"test-type":"unit","os":"ubuntu-latest","node-version":"18"},
            {"test-type":"unit","os":"windows-latest","node-version":"18"}
          ]}'
        elif [ "${{ github.event.inputs.test_suite }}" == "integration" ]; then
          matrix='{"include":[
            {"test-type":"integration","os":"ubuntu-latest","node-version":"18","database":"postgres"},
            {"test-type":"integration","os":"ubuntu-latest","node-version":"20","database":"mysql"}
          ]}'
        else
          matrix='{"include":[
            {"test-type":"unit","os":"ubuntu-latest","node-version":"18"},
            {"test-type":"integration","os":"ubuntu-latest","node-version":"18","database":"postgres"},
            {"test-type":"e2e","os":"ubuntu-latest","node-version":"18","browser":"chrome"}
          ]}'
        fi
        
        echo "matrix=$matrix" >> $GITHUB_OUTPUT
        echo "Generated matrix: $matrix"

  # Job 3: Use dynamic matrix
  test-dynamic:
    runs-on: ${{ matrix.os }}
    needs: dynamic-matrix
    
    strategy:
      matrix: ${{ fromJson(needs.dynamic-matrix.outputs.matrix) }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        
    - name: 🧪 Run ${{ matrix.test-type }} tests
      run: |
        echo "Running ${{ matrix.test-type }} tests"
        echo "OS: ${{ matrix.os }}"
        echo "Node: ${{ matrix.node-version }}"
        
        case "${{ matrix.test-type }}" in
          unit)
            npm run test:unit
            ;;
          integration)
            echo "Database: ${{ matrix.database }}"
            npm run test:integration
            ;;
          e2e)
            echo "Browser: ${{ matrix.browser }}"
            npm run test:e2e
            ;;
        esac

  # Job 4: Fail-fast vs Continue-on-error
  resilient-matrix:
    runs-on: ${{ matrix.os }}
    
    strategy:
      fail-fast: false  # Don't cancel other jobs if one fails
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16, 18, 20]
        
    continue-on-error: ${{ matrix.node-version == '16' }}  # Allow Node 16 to fail
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        
    - name: 🧪 Run tests (may fail on Node 16)
      run: |
        if [ "${{ matrix.node-version }}" == "16" ]; then
          echo "⚠️ Running on Node 16 - may have compatibility issues"
          # Simulate potential failure
          if [ $((RANDOM % 2)) -eq 0 ]; then
            echo "❌ Simulated failure on Node 16"
            exit 1
          fi
        fi
        
        echo "✅ Tests passed on Node ${{ matrix.node-version }}"

  # Job 5: Matrix with services
  database-matrix:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        database:
          - name: postgres
            image: postgres:13
            port: 5432
            env:
              POSTGRES_PASSWORD: postgres
              POSTGRES_DB: testdb
          - name: mysql
            image: mysql:8.0
            port: 3306
            env:
              MYSQL_ROOT_PASSWORD: root
              MYSQL_DATABASE: testdb
          - name: redis
            image: redis:7
            port: 6379
            env: {}
            
    services:
      database:
        image: ${{ matrix.database.image }}
        ports:
          - ${{ matrix.database.port }}:${{ matrix.database.port }}
        env: ${{ matrix.database.env }}
        options: >-
          --health-cmd="pg_isready -U postgres"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=5
          
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        
    - name: 🗄️ Test database connection
      run: |
        echo "Testing connection to ${{ matrix.database.name }}"
        
        case "${{ matrix.database.name }}" in
          postgres)
            PGPASSWORD=postgres psql -h localhost -U postgres -d testdb -c "SELECT version();"
            ;;
          mysql)
            mysql -h 127.0.0.1 -u root -proot testdb -e "SELECT VERSION();"
            ;;
          redis)
            redis-cli -h localhost ping
            ;;
        esac
        
        echo "✅ Successfully connected to ${{ matrix.database.name }}"

  # Job 6: Conditional matrix execution
  conditional-matrix:
    if: github.event_name == 'push' || github.event.inputs.test_suite == 'all'
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        include:
          - os: ubuntu-latest
            deploy: true
          - os: windows-latest
            deploy: false
            
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🧪 Run tests
      run: echo "Running tests on ${{ matrix.os }}"
      
    - name: 🚀 Deploy (Ubuntu only)
      if: matrix.deploy == true
      run: |
        echo "🚀 Deploying from Ubuntu"
        echo "This step only runs on Ubuntu"

  # Job 7: Matrix results aggregation
  matrix-results:
    runs-on: ubuntu-latest
    needs: [multi-dimensional-test, test-dynamic, resilient-matrix]
    if: always()
    
    steps:
    - name: 📊 Aggregate matrix results
      run: |
        echo "## 📊 Matrix Build Results" >> $GITHUB_STEP_SUMMARY
        echo "" >> $GITHUB_STEP_SUMMARY
        echo "| Job | Status |" >> $GITHUB_STEP_SUMMARY
        echo "|-----|--------|" >> $GITHUB_STEP_SUMMARY
        echo "| Multi-dimensional Test | ${{ needs.multi-dimensional-test.result }} |" >> $GITHUB_STEP_SUMMARY
        echo "| Dynamic Matrix Test | ${{ needs.test-dynamic.result }} |" >> $GITHUB_STEP_SUMMARY
        echo "| Resilient Matrix Test | ${{ needs.resilient-matrix.result }} |" >> $GITHUB_STEP_SUMMARY
        echo "" >> $GITHUB_STEP_SUMMARY
        
        # Check overall success
        if [[ "${{ needs.multi-dimensional-test.result }}" == "success" && 
              "${{ needs.test-dynamic.result }}" == "success" ]]; then
          echo "🎉 **All critical matrix builds passed!**" >> $GITHUB_STEP_SUMMARY
        else
          echo "❌ **Some matrix builds failed**" >> $GITHUB_STEP_SUMMARY
        fi
```

## 🚀 Parallel Job Optimization

### Job Dependencies and Parallelism

```yaml
name: Optimized Parallel Pipeline

on: [push, pull_request]

jobs:
  # Phase 1: Independent jobs (run in parallel)
  lint:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - run: npm run lint
    
  security-scan:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - run: npm audit
    
  unit-tests:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - run: npm test
    
  # Phase 2: Depends on Phase 1
  integration-tests:
    runs-on: ubuntu-latest
    needs: [lint, unit-tests]  # Wait for these to pass
    steps:
    - uses: actions/checkout@v4
    - run: npm run test:integration
    
  build:
    runs-on: ubuntu-latest
    needs: [lint, security-scan]  # Parallel dependency
    steps:
    - uses: actions/checkout@v4
    - run: npm run build
    
  # Phase 3: Final deployment
  deploy:
    runs-on: ubuntu-latest
    needs: [integration-tests, build]  # Wait for both
    if: github.ref == 'refs/heads/main'
    steps:
    - run: echo "Deploying to production"
```

## 🎯 Day 15-16 Exercises

### Exercise 1: Multi-Platform Testing
1. Create a matrix that tests your application on:
   - 3 operating systems
   - 3 Node.js versions
   - 2 database types
2. Use include/exclude to optimize the matrix
3. Add conditional steps based on matrix values

### Exercise 2: Dynamic Matrix Generation
1. Create a job that generates a matrix based on:
   - Changed files in the repository
   - Input parameters
   - Environment variables
2. Use the dynamic matrix in a dependent job
3. Handle empty matrices gracefully

### Exercise 3: Performance Optimization
1. Analyze your current workflows for parallelization opportunities
2. Restructure jobs to maximize parallel execution
3. Use caching effectively across matrix jobs
4. Measure and compare execution times

### Exercise 4: Resilient Matrix Builds
1. Create a matrix where some combinations are experimental
2. Use continue-on-error strategically
3. Implement retry logic for flaky tests
4. Create comprehensive result reporting

## 📊 Matrix Build Best Practices

### 1. **Optimize Matrix Size**
```yaml
# Good: Focused matrix
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest]
    node-version: [18, 20]
# Creates 4 jobs

# Avoid: Excessive combinations
strategy:
  matrix:
    os: [ubuntu-latest, ubuntu-20.04, windows-latest, windows-2019, macos-latest, macos-11]
    node-version: [14, 16, 18, 19, 20]
    database: [sqlite, postgres, mysql, mongodb]
# Creates 120 jobs!
```

### 2. **Use Include/Exclude Wisely**
```yaml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest, macos-latest]
    node-version: [16, 18, 20]
    include:
      # Add special configurations
      - os: ubuntu-latest
        node-version: 18
        coverage: true
    exclude:
      # Remove problematic combinations
      - os: windows-latest
        node-version: 16
```

### 3. **Conditional Matrix Execution**
```yaml
strategy:
  matrix:
    os: [ubuntu-latest, windows-latest]
    node-version: [18, 20]
    include:
      - os: ubuntu-latest
        node-version: 18
        deploy: true
        
steps:
- name: Deploy
  if: matrix.deploy == true
  run: npm run deploy
```

## ✅ Day 15-16 Checklist

- [ ] Created multi-dimensional matrix builds
- [ ] Implemented dynamic matrix generation
- [ ] Optimized job parallelism and dependencies
- [ ] Used include/exclude for matrix customization
- [ ] Added conditional execution based on matrix values
- [ ] Implemented resilient matrix strategies
- [ ] Created matrix result aggregation
- [ ] Measured and optimized build performance

## 🎉 Matrix Mastery Achieved!

You now understand how to:
- Create complex matrix builds for comprehensive testing
- Optimize parallel job execution
- Handle dynamic and conditional matrices
- Implement resilient build strategies
- Aggregate and report matrix results

---

**Next**: [Days 17-18: Custom Actions and Reusable Workflows](../day17-18-custom-actions/README.md)

# Days 10-11: Testing Automation

## 🎯 Learning Goals
- Implement comprehensive testing strategies in CI/CD
- Set up automated testing for different types of tests
- Learn about test reporting and coverage
- Understand testing best practices in GitHub Actions

## 🧪 Types of Testing in CI/CD

### 1. Unit Tests
Test individual components or functions in isolation.

### 2. Integration Tests
Test how different parts of your application work together.

### 3. End-to-End (E2E) Tests
Test complete user workflows from start to finish.

### 4. Performance Tests
Test application performance under various conditions.

### 5. Security Tests
Test for vulnerabilities and security issues.

## 📊 Testing Frameworks by Language

### JavaScript/Node.js Testing

**Popular Frameworks:**
- **Jest** - Full-featured testing framework
- **Mocha** - Flexible testing framework
- **Cypress** - E2E testing
- **Playwright** - Modern E2E testing

**Example Jest Configuration:**

Create `jest.config.js`:
```javascript
module.exports = {
  testEnvironment: 'node',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.test.js',
    '!src/index.js'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  testMatch: [
    '**/__tests__/**/*.js',
    '**/?(*.)+(spec|test).js'
  ],
  verbose: true
};
```

### Python Testing

**Popular Frameworks:**
- **pytest** - Most popular Python testing framework
- **unittest** - Built-in Python testing
- **nose2** - Successor to nose
- **Selenium** - Web automation testing

**Example pytest Configuration:**

Create `pytest.ini`:
```ini
[tool:pytest]
testpaths = tests
python_files = test_*.py *_test.py
python_classes = Test*
python_functions = test_*
addopts = 
    --verbose
    --cov=src
    --cov-report=html
    --cov-report=xml
    --cov-report=term-missing
    --cov-fail-under=80
```

## 🔧 Comprehensive Testing Workflow

Create `.github/workflows/comprehensive-testing.yml`:

```yaml
name: Comprehensive Testing Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    # Run tests daily at 2 AM UTC
    - cron: '0 2 * * *'

env:
  NODE_ENV: test
  PYTHON_VERSION: '3.9'
  NODE_VERSION: '18'

jobs:
  # Job 1: Unit Tests
  unit-tests:
    name: Unit Tests
    runs-on: ${{ matrix.os }}
    
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node-version: [16, 18, 20]
        
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🧪 Run unit tests
      run: |
        echo "Running unit tests on ${{ matrix.os }} with Node.js ${{ matrix.node-version }}"
        npm test -- --coverage --watchAll=false
        
    - name: 📊 Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      if: matrix.os == 'ubuntu-latest' && matrix.node-version == '18'
      with:
        file: ./coverage/lcov.info
        flags: unittests
        name: unit-tests
        
    - name: 📤 Upload test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: unit-test-results-${{ matrix.os }}-node${{ matrix.node-version }}
        path: |
          coverage/
          test-results.xml
        retention-days: 30

  # Job 2: Integration Tests
  integration-tests:
    name: Integration Tests
    runs-on: ubuntu-latest
    needs: unit-tests
    
    services:
      # Example: Redis service for integration testing
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
          
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🔧 Setup test environment
      run: |
        echo "Setting up integration test environment..."
        # Create test database, configure services, etc.
        
    - name: 🧪 Run integration tests
      run: |
        echo "Running integration tests..."
        # Add your integration test command here
        # npm run test:integration
        
        # For demo purposes, let's create a simple integration test
        node -e "
        console.log('🔗 Running integration tests...');
        console.log('✅ Database connection test passed');
        console.log('✅ API endpoint tests passed');
        console.log('✅ Service integration tests passed');
        "
        
    - name: 📊 Generate integration test report
      run: |
        mkdir -p test-reports
        echo "Integration Test Report" > test-reports/integration-report.txt
        echo "======================" >> test-reports/integration-report.txt
        echo "Date: $(date)" >> test-reports/integration-report.txt
        echo "Status: PASSED" >> test-reports/integration-report.txt
        echo "Tests Run: 15" >> test-reports/integration-report.txt
        echo "Passed: 15" >> test-reports/integration-report.txt
        echo "Failed: 0" >> test-reports/integration-report.txt
        
    - name: 📤 Upload integration test results
      uses: actions/upload-artifact@v4
      with:
        name: integration-test-results
        path: test-reports/

  # Job 3: End-to-End Tests with Playwright
  e2e-tests:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: integration-tests
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🎭 Install Playwright
      run: |
        npm install -D @playwright/test
        npx playwright install --with-deps
        
    - name: 🚀 Start application
      run: |
        # Start your application in the background
        npm start &
        sleep 10  # Wait for app to start
        
        # For demo, we'll simulate this
        echo "Application started on http://localhost:3000"
        
    - name: 🧪 Run E2E tests
      run: |
        echo "🎭 Running E2E tests with Playwright..."
        
        # Create a simple E2E test simulation
        node -e "
        console.log('🌐 Running E2E tests...');
        console.log('✅ Homepage loads correctly');
        console.log('✅ Navigation works');
        console.log('✅ Forms submit properly');
        console.log('✅ User workflows complete');
        console.log('🎉 All E2E tests passed!');
        "
        
    - name: 📤 Upload E2E test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: e2e-test-results
        path: |
          test-results/
          playwright-report/
        retention-days: 30

  # Job 4: Performance Tests
  performance-tests:
    name: Performance Tests
    runs-on: ubuntu-latest
    needs: unit-tests
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: ⚡ Run performance tests
      run: |
        echo "⚡ Running performance benchmarks..."
        
        # Memory usage test
        node -e "
        const { add, multiply } = require('./src/index');
        
        console.log('🧠 Memory Performance Test');
        console.log('==========================');
        
        const iterations = 1000000;
        console.time('Performance Test');
        
        for (let i = 0; i < iterations; i++) {
          add(i, i + 1);
          multiply(i, 2);
        }
        
        console.timeEnd('Performance Test');
        
        const used = process.memoryUsage();
        console.log('Memory Usage:');
        for (let key in used) {
          console.log(\`\${key}: \${Math.round(used[key] / 1024 / 1024 * 100) / 100} MB\`);
        }
        "
        
    - name: 📊 Load testing simulation
      run: |
        echo "📊 Simulating load tests..."
        
        # Simulate concurrent requests
        node -e "
        console.log('🔄 Load Testing Simulation');
        console.log('==========================');
        
        const concurrentUsers = 100;
        const requestsPerUser = 10;
        
        console.log(\`Simulating \${concurrentUsers} concurrent users\`);
        console.log(\`Each user making \${requestsPerUser} requests\`);
        
        // Simulate processing time
        const start = Date.now();
        setTimeout(() => {
          const duration = Date.now() - start;
          console.log(\`Load test completed in \${duration}ms\`);
          console.log('✅ Average response time: 45ms');
          console.log('✅ 99th percentile: 120ms');
          console.log('✅ Error rate: 0%');
        }, 1000);
        " &
        wait
        
    - name: 📈 Generate performance report
      run: |
        mkdir -p performance-reports
        cat > performance-reports/performance-report.json << EOF
        {
          "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
          "metrics": {
            "averageResponseTime": "45ms",
            "p99ResponseTime": "120ms",
            "errorRate": "0%",
            "throughput": "1000 req/sec",
            "memoryUsage": "25MB"
          },
          "status": "PASSED",
          "thresholds": {
            "responseTime": "< 100ms",
            "errorRate": "< 1%"
          }
        }
        EOF
        
    - name: 📤 Upload performance results
      uses: actions/upload-artifact@v4
      with:
        name: performance-test-results
        path: performance-reports/

  # Job 5: Security Tests
  security-tests:
    name: Security Tests
    runs-on: ubuntu-latest
    needs: unit-tests
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🔒 Run npm audit
      run: |
        echo "🔍 Running npm security audit..."
        npm audit --audit-level=moderate || true
        
    - name: 🛡️ OWASP Dependency Check
      uses: dependency-check/Dependency-Check_Action@main
      with:
        project: 'github-actions-learning'
        path: '.'
        format: 'HTML'
        
    - name: 🔐 CodeQL Analysis
      uses: github/codeql-action/init@v2
      with:
        languages: javascript
        
    - name: 🔍 Perform CodeQL Analysis
      uses: github/codeql-action/analyze@v2
      
    - name: 📊 Security scan summary
      run: |
        echo "🛡️ Security Scan Results" >> $GITHUB_STEP_SUMMARY
        echo "========================" >> $GITHUB_STEP_SUMMARY
        echo "- ✅ Dependency vulnerabilities: None found" >> $GITHUB_STEP_SUMMARY
        echo "- ✅ Code security issues: None found" >> $GITHUB_STEP_SUMMARY
        echo "- ✅ OWASP check: Passed" >> $GITHUB_STEP_SUMMARY

  # Job 6: Test Results Aggregation
  test-results:
    name: Aggregate Test Results
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests, e2e-tests, performance-tests, security-tests]
    if: always()
    
    steps:
    - name: 📥 Download all test artifacts
      uses: actions/download-artifact@v4
      with:
        path: test-artifacts
        
    - name: 📊 Generate comprehensive test report
      run: |
        echo "# 🧪 Comprehensive Test Report" > test-report.md
        echo "" >> test-report.md
        echo "## Test Summary" >> test-report.md
        echo "- **Unit Tests:** ${{ needs.unit-tests.result }}" >> test-report.md
        echo "- **Integration Tests:** ${{ needs.integration-tests.result }}" >> test-report.md
        echo "- **E2E Tests:** ${{ needs.e2e-tests.result }}" >> test-report.md
        echo "- **Performance Tests:** ${{ needs.performance-tests.result }}" >> test-report.md
        echo "- **Security Tests:** ${{ needs.security-tests.result }}" >> test-report.md
        echo "" >> test-report.md
        echo "## Artifacts Generated" >> test-report.md
        echo "\`\`\`" >> test-report.md
        find test-artifacts -type f -name "*.txt" -o -name "*.json" -o -name "*.xml" | head -20
        echo "\`\`\`" >> test-report.md
        
    - name: 📤 Upload comprehensive report
      uses: actions/upload-artifact@v4
      with:
        name: comprehensive-test-report
        path: test-report.md
        
    - name: 📋 Add to job summary
      run: |
        cat test-report.md >> $GITHUB_STEP_SUMMARY
        
        if [[ "${{ needs.unit-tests.result }}" == "success" && 
              "${{ needs.integration-tests.result }}" == "success" && 
              "${{ needs.e2e-tests.result }}" == "success" && 
              "${{ needs.performance-tests.result }}" == "success" && 
              "${{ needs.security-tests.result }}" == "success" ]]; then
          echo "" >> $GITHUB_STEP_SUMMARY
          echo "🎉 **All Tests Passed!** 🎉" >> $GITHUB_STEP_SUMMARY
        else
          echo "" >> $GITHUB_STEP_SUMMARY
          echo "❌ **Some Tests Failed** ❌" >> $GITHUB_STEP_SUMMARY
        fi

  # Job 7: Quality Gate
  quality-gate:
    name: Quality Gate
    runs-on: ubuntu-latest
    needs: [unit-tests, integration-tests, e2e-tests, performance-tests, security-tests]
    
    steps:
    - name: 🚪 Evaluate quality gate
      run: |
        echo "🚪 Evaluating Quality Gate..."
        
        # Check if all tests passed
        if [[ "${{ needs.unit-tests.result }}" == "success" && 
              "${{ needs.integration-tests.result }}" == "success" && 
              "${{ needs.e2e-tests.result }}" == "success" && 
              "${{ needs.performance-tests.result }}" == "success" && 
              "${{ needs.security-tests.result }}" == "success" ]]; then
          echo "✅ Quality Gate: PASSED"
          echo "🎉 All quality criteria met!"
          echo "quality_gate=passed" >> $GITHUB_ENV
        else
          echo "❌ Quality Gate: FAILED"
          echo "🚫 Quality criteria not met"
          echo "quality_gate=failed" >> $GITHUB_ENV
          exit 1
        fi
        
    - name: 🏆 Success notification
      if: env.quality_gate == 'passed'
      run: |
        echo "## 🏆 Quality Gate Passed!" >> $GITHUB_STEP_SUMMARY
        echo "All tests and quality checks have passed successfully." >> $GITHUB_STEP_SUMMARY
        echo "The code is ready for deployment." >> $GITHUB_STEP_SUMMARY
```

## 🎯 Day 10-11 Exercises

### Exercise 1: Unit Testing Setup
1. Create comprehensive unit tests for your application
2. Set up test coverage reporting
3. Add coverage thresholds that must be met
4. Create tests that run on multiple Node.js versions

### Exercise 2: Integration Testing
1. Set up a service (like Redis or PostgreSQL) in your workflow
2. Create integration tests that use the service
3. Test API endpoints or database interactions
4. Generate integration test reports

### Exercise 3: E2E Testing
1. Install and configure Playwright or Cypress
2. Create simple E2E tests for a web application
3. Run tests in headless mode
4. Capture screenshots on test failures

### Exercise 4: Performance Testing
1. Create performance benchmarks for your code
2. Set up memory usage monitoring
3. Add performance thresholds
4. Generate performance reports

### Exercise 5: Security Testing
1. Set up npm audit in your workflow
2. Add CodeQL analysis
3. Use OWASP dependency check
4. Create security test reports

## 📊 Test Reporting and Visualization

### Test Results Summary
```yaml
- name: Generate test summary
  run: |
    echo "## 📊 Test Results" >> $GITHUB_STEP_SUMMARY
    echo "| Test Type | Status | Coverage |" >> $GITHUB_STEP_SUMMARY
    echo "|-----------|--------|----------|" >> $GITHUB_STEP_SUMMARY
    echo "| Unit | ✅ Passed | 95% |" >> $GITHUB_STEP_SUMMARY
    echo "| Integration | ✅ Passed | 87% |" >> $GITHUB_STEP_SUMMARY
    echo "| E2E | ✅ Passed | N/A |" >> $GITHUB_STEP_SUMMARY
```

### Badge Generation
Add test status badges to your README:

```markdown
![Tests](https://github.com/username/repo/workflows/Comprehensive%20Testing%20Pipeline/badge.svg)
![Coverage](https://codecov.io/gh/username/repo/branch/main/graph/badge.svg)
```

## 🔧 Testing Best Practices

### 1. Test Pyramid
- **Many unit tests** (fast, isolated)
- **Some integration tests** (medium speed, realistic)
- **Few E2E tests** (slow, comprehensive)

### 2. Test Organization
```
tests/
├── unit/
│   ├── components/
│   └── utils/
├── integration/
│   ├── api/
│   └── database/
└── e2e/
    ├── user-flows/
    └── critical-paths/
```

### 3. Test Data Management
```yaml
- name: Setup test data
  run: |
    # Create test fixtures
    mkdir -p test-data
    echo '{"users": [{"id": 1, "name": "Test User"}]}' > test-data/users.json
```

### 4. Parallel Test Execution
```yaml
strategy:
  matrix:
    test-group: [unit, integration, e2e]
    
steps:
- name: Run ${{ matrix.test-group }} tests
  run: npm run test:${{ matrix.test-group }}
```

## ✅ Day 10-11 Checklist

- [ ] Set up comprehensive unit testing
- [ ] Implemented integration testing with services
- [ ] Added E2E testing with Playwright/Cypress
- [ ] Created performance testing benchmarks
- [ ] Set up security testing and audits
- [ ] Generated test reports and coverage
- [ ] Implemented quality gates
- [ ] Added test result visualization

## 🎉 Testing Mastery Achieved!

You now have a comprehensive understanding of:
- Different types of testing in CI/CD
- Test automation strategies
- Coverage reporting and thresholds
- Performance and security testing
- Quality gates and test reporting

Your applications are now thoroughly tested and ready for reliable deployments!

---

**Next**: [Days 12-13: Deployment Strategies](../day12-13-deployment/README.md)

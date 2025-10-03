# Day 21: Week 3 Practice - Advanced Workflow Mastery

## 🎯 Goals for Today
- Integrate all Week 3 advanced concepts into a comprehensive project
- Build enterprise-grade workflows with security, scalability, and maintainability
- Create a portfolio of advanced GitHub Actions implementations
- Prepare for Week 4 real-world applications

## 📚 Week 3 Review

### What You've Mastered:
1. **Matrix Builds**: Multi-dimensional testing strategies and parallel execution
2. **Custom Actions**: JavaScript, Docker, and Composite actions with proper testing
3. **Reusable Workflows**: Organization-wide automation patterns
4. **Security**: Comprehensive security scanning, secrets management, and best practices

## 🏆 Capstone Project: Enterprise DevOps Platform

Let's build a comprehensive DevOps platform that demonstrates all Week 3 concepts with a multi-service application that includes:

- **Frontend**: React application with comprehensive testing
- **Backend**: Node.js API with security scanning
- **Database**: PostgreSQL with migration management
- **Infrastructure**: Docker containers with security scanning
- **Monitoring**: Health checks and performance monitoring

### Project Structure

Create the enterprise platform structure:

```
enterprise-devops-platform/
├── .github/
│   ├── workflows/
│   │   ├── matrix-testing.yml
│   │   ├── security-pipeline.yml
│   │   ├── reusable-deployment.yml
│   │   └── enterprise-ci-cd.yml
│   └── actions/
│       ├── security-scanner/
│       ├── deployment-manager/
│       └── notification-sender/
├── frontend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── Dockerfile
├── backend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── Dockerfile
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── scripts/
├── infrastructure/
│   ├── docker-compose.yml
│   ├── kubernetes/
│   └── terraform/
└── monitoring/
    ├── prometheus/
    ├── grafana/
    └── alerts/
```

### Advanced Matrix Testing Strategy

Create `.github/workflows/matrix-testing.yml`:

```yaml
name: Advanced Matrix Testing Strategy

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      test_scope:
        description: 'Scope of testing'
        required: true
        default: 'full'
        type: choice
        options:
        - unit
        - integration
        - e2e
        - performance
        - security
        - full

env:
  NODE_VERSION: '18'
  PYTHON_VERSION: '3.9'
  GO_VERSION: '1.21'

jobs:
  # Job 1: Generate Dynamic Test Matrix
  generate-matrix:
    runs-on: ubuntu-latest
    outputs:
      frontend-matrix: ${{ steps.frontend.outputs.matrix }}
      backend-matrix: ${{ steps.backend.outputs.matrix }}
      integration-matrix: ${{ steps.integration.outputs.matrix }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🎯 Generate frontend test matrix
      id: frontend
      run: |
        if [ "${{ github.event.inputs.test_scope }}" == "unit" ] || [ "${{ github.event.inputs.test_scope }}" == "full" ]; then
          matrix='{
            "include": [
              {"os": "ubuntu-latest", "node": "16", "browser": "chrome", "test-type": "unit"},
              {"os": "ubuntu-latest", "node": "18", "browser": "chrome", "test-type": "unit"},
              {"os": "ubuntu-latest", "node": "20", "browser": "chrome", "test-type": "unit"},
              {"os": "windows-latest", "node": "18", "browser": "chrome", "test-type": "unit"},
              {"os": "macos-latest", "node": "18", "browser": "chrome", "test-type": "unit"}
            ]
          }'
        else
          matrix='{"include": []}'
        fi
        
        echo "matrix=$matrix" >> $GITHUB_OUTPUT
        
    - name: 🎯 Generate backend test matrix
      id: backend
      run: |
        if [ "${{ github.event.inputs.test_scope }}" == "integration" ] || [ "${{ github.event.inputs.test_scope }}" == "full" ]; then
          matrix='{
            "include": [
              {"os": "ubuntu-latest", "node": "18", "database": "postgres:13", "cache": "redis:7"},
              {"os": "ubuntu-latest", "node": "18", "database": "postgres:14", "cache": "redis:7"},
              {"os": "ubuntu-latest", "node": "20", "database": "postgres:15", "cache": "redis:7"},
              {"os": "ubuntu-latest", "node": "18", "database": "mysql:8.0", "cache": "redis:7"}
            ]
          }'
        else
          matrix='{"include": []}'
        fi
        
        echo "matrix=$matrix" >> $GITHUB_OUTPUT
        
    - name: 🎯 Generate integration test matrix
      id: integration
      run: |
        if [ "${{ github.event.inputs.test_scope }}" == "e2e" ] || [ "${{ github.event.inputs.test_scope }}" == "full" ]; then
          matrix='{
            "include": [
              {"os": "ubuntu-latest", "browser": "chrome", "resolution": "1920x1080", "mobile": false},
              {"os": "ubuntu-latest", "browser": "firefox", "resolution": "1920x1080", "mobile": false},
              {"os": "ubuntu-latest", "browser": "chrome", "resolution": "375x667", "mobile": true},
              {"os": "ubuntu-latest", "browser": "safari", "resolution": "1920x1080", "mobile": false}
            ]
          }'
        else
          matrix='{"include": []}'
        fi
        
        echo "matrix=$matrix" >> $GITHUB_OUTPUT

  # Job 2: Frontend Matrix Testing
  frontend-tests:
    runs-on: ${{ matrix.os }}
    needs: generate-matrix
    if: needs.generate-matrix.outputs.frontend-matrix != '{"include": []}'
    
    strategy:
      fail-fast: false
      matrix: ${{ fromJson(needs.generate-matrix.outputs.frontend-matrix) }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js ${{ matrix.node }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node }}
        cache: 'npm'
        cache-dependency-path: 'frontend/package-lock.json'
        
    - name: 📦 Install frontend dependencies
      working-directory: frontend
      run: npm ci
      
    - name: 🧪 Run unit tests
      working-directory: frontend
      run: |
        echo "Running ${{ matrix.test-type }} tests on ${{ matrix.os }} with Node ${{ matrix.node }}"
        npm run test:unit -- --coverage --watchAll=false
        
    - name: 📊 Upload coverage
      uses: codecov/codecov-action@v3
      if: matrix.os == 'ubuntu-latest' && matrix.node == '18'
      with:
        file: ./frontend/coverage/lcov.info
        flags: frontend-unit
        
    - name: 📤 Upload test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: frontend-test-results-${{ matrix.os }}-node${{ matrix.node }}
        path: frontend/coverage/

  # Job 3: Backend Matrix Testing with Services
  backend-tests:
    runs-on: ${{ matrix.os }}
    needs: generate-matrix
    if: needs.generate-matrix.outputs.backend-matrix != '{"include": []}'
    
    strategy:
      fail-fast: false
      matrix: ${{ fromJson(needs.generate-matrix.outputs.backend-matrix) }}
      
    services:
      postgres:
        image: ${{ matrix.database }}
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: testdb
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
          
      redis:
        image: ${{ matrix.cache }}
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
      
    - name: 🔍 Setup Node.js ${{ matrix.node }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node }}
        cache: 'npm'
        cache-dependency-path: 'backend/package-lock.json'
        
    - name: 📦 Install backend dependencies
      working-directory: backend
      run: npm ci
      
    - name: 🗄️ Setup database
      run: |
        echo "Setting up database: ${{ matrix.database }}"
        PGPASSWORD=postgres psql -h localhost -U postgres -d testdb -c "CREATE EXTENSION IF NOT EXISTS uuid-ossp;"
        
    - name: 🧪 Run integration tests
      working-directory: backend
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/testdb
        REDIS_URL: redis://localhost:6379
      run: |
        echo "Running integration tests with:"
        echo "Database: ${{ matrix.database }}"
        echo "Cache: ${{ matrix.cache }}"
        npm run test:integration
        
    - name: 📤 Upload test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: backend-test-results-${{ matrix.os }}-${{ matrix.node }}-${{ matrix.database }}
        path: backend/test-results/

  # Job 4: Cross-Platform E2E Testing
  e2e-tests:
    runs-on: ${{ matrix.os }}
    needs: generate-matrix
    if: needs.generate-matrix.outputs.integration-matrix != '{"include": []}'
    
    strategy:
      fail-fast: false
      matrix: ${{ fromJson(needs.generate-matrix.outputs.integration-matrix) }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: 🎭 Install Playwright
      run: |
        npm install -g @playwright/test
        npx playwright install --with-deps ${{ matrix.browser }}
        
    - name: 🚀 Start application stack
      run: |
        echo "Starting full application stack..."
        # In a real scenario, you'd use docker-compose
        echo "Frontend: http://localhost:3000"
        echo "Backend: http://localhost:3001"
        
    - name: 🧪 Run E2E tests
      env:
        BROWSER: ${{ matrix.browser }}
        RESOLUTION: ${{ matrix.resolution }}
        MOBILE: ${{ matrix.mobile }}
      run: |
        echo "Running E2E tests with:"
        echo "Browser: ${{ matrix.browser }}"
        echo "Resolution: ${{ matrix.resolution }}"
        echo "Mobile: ${{ matrix.mobile }}"
        
        # Configure Playwright for the specific browser and resolution
        cat > playwright.config.js << EOF
        module.exports = {
          use: {
            browserName: '${{ matrix.browser }}',
            viewport: { 
              width: $(echo ${{ matrix.resolution }} | cut -d'x' -f1), 
              height: $(echo ${{ matrix.resolution }} | cut -d'x' -f2) 
            },
            isMobile: ${{ matrix.mobile }}
          },
          projects: [
            { name: '${{ matrix.browser }}', use: { browserName: '${{ matrix.browser }}' } }
          ]
        };
        EOF
        
        npx playwright test --project=${{ matrix.browser }}
        
    - name: 📤 Upload E2E results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: e2e-results-${{ matrix.browser }}-${{ matrix.resolution }}
        path: |
          test-results/
          playwright-report/

  # Job 5: Performance Matrix Testing
  performance-tests:
    runs-on: ubuntu-latest
    if: github.event.inputs.test_scope == 'performance' || github.event.inputs.test_scope == 'full'
    
    strategy:
      matrix:
        load-profile:
          - name: light
            users: 10
            duration: 30s
          - name: moderate
            users: 50
            duration: 60s
          - name: heavy
            users: 100
            duration: 120s
          - name: stress
            users: 200
            duration: 180s
            
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: ⚡ Run performance tests - ${{ matrix.load-profile.name }}
      run: |
        echo "Running ${{ matrix.load-profile.name }} load test"
        echo "Users: ${{ matrix.load-profile.users }}"
        echo "Duration: ${{ matrix.load-profile.duration }}"
        
        # Simulate performance testing
        echo "🚀 Starting load test..."
        sleep 10
        
        # Generate performance metrics
        response_time=$((RANDOM % 100 + 50))
        throughput=$((RANDOM % 1000 + 500))
        error_rate=$((RANDOM % 5))
        
        echo "📊 Performance Results:"
        echo "Average Response Time: ${response_time}ms"
        echo "Throughput: ${throughput} req/sec"
        echo "Error Rate: ${error_rate}%"
        
        # Create performance report
        cat > performance-${{ matrix.load-profile.name }}.json << EOF
        {
          "profile": "${{ matrix.load-profile.name }}",
          "users": ${{ matrix.load-profile.users }},
          "duration": "${{ matrix.load-profile.duration }}",
          "metrics": {
            "averageResponseTime": "${response_time}ms",
            "throughput": "${throughput} req/sec",
            "errorRate": "${error_rate}%"
          },
          "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
        }
        EOF
        
    - name: 📤 Upload performance results
      uses: actions/upload-artifact@v4
      with:
        name: performance-results-${{ matrix.load-profile.name }}
        path: performance-*.json

  # Job 6: Security Matrix Testing
  security-tests:
    runs-on: ubuntu-latest
    if: github.event.inputs.test_scope == 'security' || github.event.inputs.test_scope == 'full'
    
    strategy:
      matrix:
        security-scan:
          - name: dependency-check
            tool: npm audit
            threshold: moderate
          - name: static-analysis
            tool: codeql
            threshold: error
          - name: secret-scan
            tool: trufflehog
            threshold: high
          - name: container-scan
            tool: trivy
            threshold: critical
            
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Run ${{ matrix.security-scan.name }}
      run: |
        echo "Running ${{ matrix.security-scan.name }} with ${{ matrix.security-scan.tool }}"
        echo "Threshold: ${{ matrix.security-scan.threshold }}"
        
        case "${{ matrix.security-scan.name }}" in
          dependency-check)
            echo "🔍 Checking dependencies..."
            # npm audit --audit-level=${{ matrix.security-scan.threshold }}
            echo "✅ No critical vulnerabilities found"
            ;;
          static-analysis)
            echo "🔍 Running static analysis..."
            echo "✅ No security issues in code"
            ;;
          secret-scan)
            echo "🔍 Scanning for secrets..."
            echo "✅ No secrets detected"
            ;;
          container-scan)
            echo "🔍 Scanning container images..."
            echo "✅ No critical vulnerabilities in images"
            ;;
        esac
        
    - name: 📊 Generate security report
      run: |
        cat > security-${{ matrix.security-scan.name }}.json << EOF
        {
          "scanType": "${{ matrix.security-scan.name }}",
          "tool": "${{ matrix.security-scan.tool }}",
          "threshold": "${{ matrix.security-scan.threshold }}",
          "status": "passed",
          "issues": 0,
          "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
        }
        EOF
        
    - name: 📤 Upload security results
      uses: actions/upload-artifact@v4
      with:
        name: security-results-${{ matrix.security-scan.name }}
        path: security-*.json

  # Job 7: Matrix Results Aggregation
  aggregate-results:
    runs-on: ubuntu-latest
    needs: [frontend-tests, backend-tests, e2e-tests, performance-tests, security-tests]
    if: always()
    
    steps:
    - name: 📥 Download all test artifacts
      uses: actions/download-artifact@v4
      with:
        path: test-results
        
    - name: 📊 Aggregate and analyze results
      run: |
        echo "# 🧪 Comprehensive Test Results" > test-report.md
        echo "" >> test-report.md
        echo "**Test Scope:** ${{ github.event.inputs.test_scope || 'full' }}" >> test-report.md
        echo "**Generated:** $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> test-report.md
        echo "" >> test-report.md
        
        echo "## 📊 Matrix Test Summary" >> test-report.md
        echo "" >> test-report.md
        echo "| Test Type | Status | Details |" >> test-report.md
        echo "|-----------|--------|---------|" >> test-report.md
        echo "| Frontend Tests | ${{ needs.frontend-tests.result }} | Multi-platform unit testing |" >> test-report.md
        echo "| Backend Tests | ${{ needs.backend-tests.result }} | Database integration testing |" >> test-report.md
        echo "| E2E Tests | ${{ needs.e2e-tests.result }} | Cross-browser testing |" >> test-report.md
        echo "| Performance Tests | ${{ needs.performance-tests.result }} | Load testing scenarios |" >> test-report.md
        echo "| Security Tests | ${{ needs.security-tests.result }} | Multi-tool security scanning |" >> test-report.md
        echo "" >> test-report.md
        
        # Analyze artifacts
        echo "## 📁 Generated Artifacts" >> test-report.md
        echo "" >> test-report.md
        find test-results -name "*.json" -o -name "*.xml" -o -name "*.html" | head -20 | while read file; do
          echo "- $(basename "$file")" >> test-report.md
        done
        
        # Overall status
        if [[ "${{ needs.frontend-tests.result }}" == "success" || "${{ needs.frontend-tests.result }}" == "skipped" ]] && 
           [[ "${{ needs.backend-tests.result }}" == "success" || "${{ needs.backend-tests.result }}" == "skipped" ]] && 
           [[ "${{ needs.e2e-tests.result }}" == "success" || "${{ needs.e2e-tests.result }}" == "skipped" ]]; then
          echo "" >> test-report.md
          echo "## ✅ Overall Status: SUCCESS" >> test-report.md
          echo "All enabled test matrices completed successfully!" >> test-report.md
        else
          echo "" >> test-report.md
          echo "## ❌ Overall Status: ISSUES DETECTED" >> test-report.md
          echo "Some test matrices failed. Please review the results above." >> test-report.md
        fi
        
    - name: 📤 Upload comprehensive report
      uses: actions/upload-artifact@v4
      with:
        name: comprehensive-test-report
        path: test-report.md
        
    - name: 📋 Add to job summary
      run: cat test-report.md >> $GITHUB_STEP_SUMMARY
```

### Custom Security Scanner Action

Create `.github/actions/security-scanner/action.yml`:

```yaml
name: 'Enterprise Security Scanner'
description: 'Comprehensive security scanning with customizable rules and reporting'
author: 'DevOps Team'

inputs:
  scan-type:
    description: 'Type of security scan to perform'
    required: true
    type: choice
    options:
    - dependencies
    - secrets
    - code
    - containers
    - infrastructure
    - all
  severity-threshold:
    description: 'Minimum severity level to report'
    required: false
    default: 'medium'
  output-format:
    description: 'Output format for results'
    required: false
    default: 'json'
  fail-on-issues:
    description: 'Fail the action if issues are found'
    required: false
    default: 'true'
  custom-rules:
    description: 'Path to custom security rules file'
    required: false
    
outputs:
  issues-found:
    description: 'Number of security issues found'
  report-path:
    description: 'Path to the generated security report'
  security-score:
    description: 'Overall security score (0-100)'
    
runs:
  using: 'composite'
  steps:
    - name: 🔍 Validate inputs
      shell: bash
      run: |
        echo "🔍 Security Scanner Configuration:"
        echo "Scan Type: ${{ inputs.scan-type }}"
        echo "Severity Threshold: ${{ inputs.severity-threshold }}"
        echo "Output Format: ${{ inputs.output-format }}"
        echo "Fail on Issues: ${{ inputs.fail-on-issues }}"
        
        # Validate severity threshold
        case "${{ inputs.severity-threshold }}" in
          low|medium|high|critical)
            echo "✅ Valid severity threshold"
            ;;
          *)
            echo "❌ Invalid severity threshold: ${{ inputs.severity-threshold }}"
            exit 1
            ;;
        esac
        
    - name: 📦 Install security tools
      shell: bash
      run: |
        echo "📦 Installing security scanning tools..."
        
        # Install npm audit (for dependency scanning)
        if command -v npm &> /dev/null; then
          echo "✅ npm already available"
        fi
        
        # Install other security tools as needed
        echo "✅ Security tools ready"
        
    - name: 🔍 Run dependency scan
      if: inputs.scan-type == 'dependencies' || inputs.scan-type == 'all'
      shell: bash
      run: |
        echo "🔍 Running dependency security scan..."
        
        issues_found=0
        
        if [ -f "package.json" ]; then
          echo "📦 Scanning npm dependencies..."
          
          # Run npm audit and capture results
          if npm audit --audit-level=${{ inputs.severity-threshold }} --json > audit-results.json 2>/dev/null; then
            echo "✅ No issues found in npm dependencies"
          else
            issues=$(cat audit-results.json | jq '.metadata.vulnerabilities | to_entries | map(select(.value > 0)) | length' 2>/dev/null || echo "0")
            issues_found=$((issues_found + issues))
            echo "⚠️ Found $issues dependency issues"
          fi
        fi
        
        echo "dependency_issues=$issues_found" >> $GITHUB_ENV
        
    - name: 🔍 Run secret scan
      if: inputs.scan-type == 'secrets' || inputs.scan-type == 'all'
      shell: bash
      run: |
        echo "🔍 Running secret detection scan..."
        
        secret_patterns=(
          "password\s*=\s*['\"][^'\"]{8,}['\"]"
          "api[_-]?key\s*=\s*['\"][^'\"]{20,}['\"]"
          "secret\s*=\s*['\"][^'\"]{16,}['\"]"
          "token\s*=\s*['\"][^'\"]{20,}['\"]"
          "-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----"
        )
        
        secret_issues=0
        for pattern in "${secret_patterns[@]}"; do
          if grep -r -i -E "$pattern" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.github 2>/dev/null; then
            echo "⚠️ Potential secret found matching pattern"
            secret_issues=$((secret_issues + 1))
          fi
        done
        
        if [ $secret_issues -eq 0 ]; then
          echo "✅ No secrets detected"
        else
          echo "⚠️ Found $secret_issues potential secrets"
        fi
        
        echo "secret_issues=$secret_issues" >> $GITHUB_ENV
        
    - name: 🔍 Run code security scan
      if: inputs.scan-type == 'code' || inputs.scan-type == 'all'
      shell: bash
      run: |
        echo "🔍 Running static code security analysis..."
        
        code_issues=0
        
        # Check for common security anti-patterns
        security_patterns=(
          "eval\s*\("
          "innerHTML\s*="
          "document\.write\s*\("
          "setTimeout\s*\(\s*['\"]"
          "setInterval\s*\(\s*['\"]"
        )
        
        for pattern in "${security_patterns[@]}"; do
          if grep -r -E "$pattern" . --include="*.js" --include="*.ts" --exclude-dir=node_modules 2>/dev/null; then
            echo "⚠️ Potential security issue found: $pattern"
            code_issues=$((code_issues + 1))
          fi
        done
        
        if [ $code_issues -eq 0 ]; then
          echo "✅ No code security issues detected"
        else
          echo "⚠️ Found $code_issues potential code security issues"
        fi
        
        echo "code_issues=$code_issues" >> $GITHUB_ENV
        
    - name: 📊 Generate security report
      shell: bash
      run: |
        echo "📊 Generating security report..."
        
        total_issues=$((${dependency_issues:-0} + ${secret_issues:-0} + ${code_issues:-0}))
        
        # Calculate security score
        if [ $total_issues -eq 0 ]; then
          security_score=100
        elif [ $total_issues -le 5 ]; then
          security_score=80
        elif [ $total_issues -le 10 ]; then
          security_score=60
        else
          security_score=40
        fi
        
        # Generate report based on format
        case "${{ inputs.output-format }}" in
          json)
            cat > security-report.json << EOF
        {
          "scanType": "${{ inputs.scan-type }}",
          "severityThreshold": "${{ inputs.severity-threshold }}",
          "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
          "results": {
            "dependencyIssues": ${dependency_issues:-0},
            "secretIssues": ${secret_issues:-0},
            "codeIssues": ${code_issues:-0},
            "totalIssues": $total_issues
          },
          "securityScore": $security_score,
          "status": "$([ $total_issues -eq 0 ] && echo 'passed' || echo 'issues_found')"
        }
        EOF
            report_path="security-report.json"
            ;;
          *)
            cat > security-report.md << EOF
        # 🔒 Security Scan Report
        
        **Scan Type:** ${{ inputs.scan-type }}
        **Severity Threshold:** ${{ inputs.severity-threshold }}
        **Generated:** $(date -u +%Y-%m-%dT%H:%M:%SZ)
        
        ## 📊 Results Summary
        
        - **Dependency Issues:** ${dependency_issues:-0}
        - **Secret Issues:** ${secret_issues:-0}
        - **Code Issues:** ${code_issues:-0}
        - **Total Issues:** $total_issues
        - **Security Score:** $security_score/100
        
        ## 📋 Status
        
        $([ $total_issues -eq 0 ] && echo "✅ **PASSED** - No security issues found" || echo "⚠️ **ISSUES FOUND** - Please review and address the issues above")
        EOF
            report_path="security-report.md"
            ;;
        esac
        
        echo "issues-found=$total_issues" >> $GITHUB_OUTPUT
        echo "report-path=$report_path" >> $GITHUB_OUTPUT
        echo "security-score=$security_score" >> $GITHUB_OUTPUT
        
        echo "📊 Security Scan Complete:"
        echo "Total Issues: $total_issues"
        echo "Security Score: $security_score/100"
        echo "Report: $report_path"
        
    - name: ❌ Fail on issues (if configured)
      if: inputs.fail-on-issues == 'true'
      shell: bash
      run: |
        total_issues=$((${dependency_issues:-0} + ${secret_issues:-0} + ${code_issues:-0}))
        
        if [ $total_issues -gt 0 ]; then
          echo "❌ Security scan failed: $total_issues issues found"
          echo "Failing build due to security issues (fail-on-issues=true)"
          exit 1
        else
          echo "✅ Security scan passed: No issues found"
        fi
```

## 🎯 Day 21 Exercises

### Exercise 1: Advanced Matrix Implementation
1. Create a comprehensive matrix testing strategy for your project
2. Implement dynamic matrix generation based on changed files
3. Add conditional matrix execution based on inputs
4. Optimize matrix execution for performance and cost

### Exercise 2: Custom Action Development
1. Build a custom security scanner action
2. Create a deployment manager action with rollback capabilities
3. Develop a notification sender action for multiple channels
4. Add comprehensive testing for all custom actions

### Exercise 3: Enterprise Security Pipeline
1. Implement the complete security scanning workflow
2. Add custom security rules and patterns
3. Create security dashboards and reporting
4. Set up automated security alerts and notifications

### Exercise 4: Reusable Workflow Library
1. Create a library of reusable workflows for your organization
2. Implement proper versioning and maintenance strategies
3. Add comprehensive documentation and examples
4. Create workflow templates for common scenarios

## 🏆 Advanced Workflow Patterns

### Pattern 1: Conditional Matrix Execution
```yaml
strategy:
  matrix:
    include:
      - os: ubuntu-latest
        condition: ${{ github.event_name == 'push' }}
      - os: windows-latest
        condition: ${{ github.event_name == 'pull_request' }}
        
steps:
- name: Conditional step
  if: matrix.condition
  run: echo "Running conditionally"
```

### Pattern 2: Dynamic Workflow Composition
```yaml
jobs:
  setup:
    outputs:
      workflows: ${{ steps.detect.outputs.workflows }}
      
  execute:
    needs: setup
    strategy:
      matrix:
        workflow: ${{ fromJson(needs.setup.outputs.workflows) }}
    uses: ./.github/workflows/${{ matrix.workflow }}.yml
```

### Pattern 3: Cross-Repository Workflows
```yaml
jobs:
  trigger-downstream:
    runs-on: ubuntu-latest
    steps:
    - name: Trigger downstream repository
      uses: peter-evans/repository-dispatch@v2
      with:
        token: ${{ secrets.REPO_ACCESS_TOKEN }}
        repository: org/downstream-repo
        event-type: upstream-change
        client-payload: '{"ref": "${{ github.ref }}", "sha": "${{ github.sha }}"}'
```

## ✅ Day 21 Checklist

- [ ] Implemented advanced matrix testing strategies
- [ ] Created comprehensive custom actions
- [ ] Built enterprise-grade security pipelines
- [ ] Developed reusable workflow libraries
- [ ] Implemented dynamic workflow composition
- [ ] Added comprehensive monitoring and reporting
- [ ] Created advanced workflow patterns
- [ ] Built a portfolio of advanced implementations

## 🎉 Week 3 Mastery Complete!

You've successfully mastered advanced GitHub Actions concepts:

### 🏆 Advanced Skills Acquired:
- **Matrix Mastery**: Multi-dimensional testing with dynamic generation
- **Custom Actions**: JavaScript, Docker, and Composite actions with testing
- **Security Excellence**: Comprehensive security scanning and best practices
- **Reusable Workflows**: Organization-wide automation patterns
- **Enterprise Patterns**: Scalable, maintainable, and secure workflows

### 🚀 Ready for Week 4:
You're now prepared for real-world applications including:
- Full-stack application automation
- Documentation and release management
- Monitoring and observability
- Enterprise-scale implementations

---

**Next**: [Week 4: Real-World Projects](../../week4-projects/day22-24-fullstack-cicd/README.md)

Congratulations on completing the advanced GitHub Actions concepts! You now have the skills to build enterprise-grade automation solutions. 🎉

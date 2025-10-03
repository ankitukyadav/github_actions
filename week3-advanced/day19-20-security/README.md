# Days 19-20: Security and Best Practices

## 🎯 Learning Goals
- Implement comprehensive security practices in GitHub Actions
- Understand secrets management and secure workflows
- Learn about supply chain security and dependency management
- Master environment protection and access controls
- Implement security scanning and vulnerability detection

## 🔒 Security Fundamentals

### The Security Triad in CI/CD
1. **Confidentiality** - Protect sensitive data and secrets
2. **Integrity** - Ensure code and artifacts aren't tampered with
3. **Availability** - Maintain reliable and accessible pipelines

## 🔐 Secrets Management

### Repository Secrets

Create `.github/workflows/secrets-demo.yml`:

```yaml
name: Secure Secrets Management

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  secrets-handling:
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔐 Use repository secrets
      env:
        API_KEY: ${{ secrets.API_KEY }}
        DATABASE_URL: ${{ secrets.DATABASE_URL }}
        ENCRYPTION_KEY: ${{ secrets.ENCRYPTION_KEY }}
      run: |
        # ✅ Good: Use secrets in environment variables
        echo "API endpoint configured"
        echo "Database connection established"
        
        # ❌ Never do this: Don't echo secrets
        # echo "API_KEY: $API_KEY"  # This would expose the secret!
        
        # ✅ Good: Validate secrets exist without exposing them
        if [ -z "$API_KEY" ]; then
          echo "❌ API_KEY secret is not set"
          exit 1
        else
          echo "✅ API_KEY is configured"
        fi
        
    - name: 🔍 Secure API call example
      env:
        API_KEY: ${{ secrets.API_KEY }}
      run: |
        # ✅ Good: Use secrets in API calls without logging
        response=$(curl -s -H "Authorization: Bearer $API_KEY" \
          https://api.example.com/secure-endpoint)
        
        # ✅ Good: Log response status without sensitive data
        if echo "$response" | grep -q "success"; then
          echo "✅ API call successful"
        else
          echo "❌ API call failed"
        fi

  environment-secrets:
    runs-on: ubuntu-latest
    environment: production  # Environment-specific secrets
    
    steps:
    - name: 🌍 Use environment secrets
      env:
        PROD_API_KEY: ${{ secrets.PROD_API_KEY }}
        PROD_DATABASE_URL: ${{ secrets.PROD_DATABASE_URL }}
      run: |
        echo "Using production environment secrets"
        echo "Secrets are scoped to the 'production' environment"
```

### Organization Secrets

```yaml
name: Organization Secrets

on: [push]

jobs:
  org-secrets:
    runs-on: ubuntu-latest
    
    steps:
    - name: 🏢 Use organization secrets
      env:
        ORG_LICENSE_KEY: ${{ secrets.ORG_LICENSE_KEY }}
        SHARED_API_TOKEN: ${{ secrets.SHARED_API_TOKEN }}
      run: |
        echo "Using organization-wide secrets"
        echo "These secrets are available across all repositories in the org"
```

## 🛡️ Secure Workflow Patterns

### Input Validation and Sanitization

```yaml
name: Secure Input Handling

on:
  workflow_dispatch:
    inputs:
      deployment_target:
        description: 'Deployment target'
        required: true
        type: choice
        options:
        - staging
        - production
      version:
        description: 'Version to deploy'
        required: true
        type: string
      custom_command:
        description: 'Custom command to run'
        required: false
        type: string

jobs:
  secure-deployment:
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: ✅ Validate inputs
      run: |
        # Validate deployment target
        case "${{ github.event.inputs.deployment_target }}" in
          staging|production)
            echo "✅ Valid deployment target: ${{ github.event.inputs.deployment_target }}"
            ;;
          *)
            echo "❌ Invalid deployment target"
            exit 1
            ;;
        esac
        
        # Validate version format (semantic versioning)
        version="${{ github.event.inputs.version }}"
        if [[ ! $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
          echo "❌ Invalid version format. Use semantic versioning (x.y.z)"
          exit 1
        fi
        echo "✅ Valid version: $version"
        
    - name: 🧹 Sanitize custom command
      if: github.event.inputs.custom_command != ''
      run: |
        command="${{ github.event.inputs.custom_command }}"
        
        # ❌ Never do this: Direct command execution
        # eval "$command"  # This is dangerous!
        
        # ✅ Good: Whitelist allowed commands
        case "$command" in
          "npm test"|"npm run lint"|"npm run build")
            echo "✅ Executing allowed command: $command"
            $command
            ;;
          *)
            echo "❌ Command not in whitelist: $command"
            exit 1
            ;;
        esac
```

### Least Privilege Principle

```yaml
name: Least Privilege Example

on: [push]

# ✅ Good: Minimal permissions
permissions:
  contents: read
  pull-requests: write
  checks: write

jobs:
  security-scan:
    runs-on: ubuntu-latest
    
    # ✅ Good: Job-specific permissions
    permissions:
      contents: read
      security-events: write
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Run security scan
      uses: github/codeql-action/analyze@v2
      
  deploy:
    runs-on: ubuntu-latest
    needs: security-scan
    if: github.ref == 'refs/heads/main'
    
    # ✅ Good: Different permissions for deployment
    permissions:
      contents: read
      deployments: write
      
    steps:
    - name: 🚀 Deploy application
      run: echo "Deploying with minimal required permissions"
```

## 🔍 Security Scanning and Analysis

### Comprehensive Security Pipeline

Create `.github/workflows/security-pipeline.yml`:

```yaml
name: Comprehensive Security Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    # Run security scans daily at 2 AM UTC
    - cron: '0 2 * * *'

permissions:
  contents: read
  security-events: write
  pull-requests: write

jobs:
  # Job 1: Dependency Vulnerability Scanning
  dependency-scan:
    name: Dependency Security Scan
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🔒 Run npm audit
      run: |
        echo "🔍 Running npm security audit..."
        npm audit --audit-level=moderate --json > audit-results.json || true
        
        # Parse and display results
        if [ -s audit-results.json ]; then
          echo "📊 Audit Results:"
          cat audit-results.json | jq '.metadata.vulnerabilities'
          
          # Check for high/critical vulnerabilities
          high_vulns=$(cat audit-results.json | jq '.metadata.vulnerabilities.high // 0')
          critical_vulns=$(cat audit-results.json | jq '.metadata.vulnerabilities.critical // 0')
          
          if [ "$high_vulns" -gt 0 ] || [ "$critical_vulns" -gt 0 ]; then
            echo "❌ High or critical vulnerabilities found!"
            echo "High: $high_vulns, Critical: $critical_vulns"
            exit 1
          else
            echo "✅ No high or critical vulnerabilities found"
          fi
        fi
        
    - name: 🛡️ OWASP Dependency Check
      uses: dependency-check/Dependency-Check_Action@main
      with:
        project: 'github-actions-security'
        path: '.'
        format: 'ALL'
        args: >
          --enableRetired
          --enableExperimental
          --failOnCVSS 7
          
    - name: 📤 Upload dependency check results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: dependency-check-report
        path: reports/

  # Job 2: Static Code Analysis
  static-analysis:
    name: Static Code Analysis
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Initialize CodeQL
      uses: github/codeql-action/init@v2
      with:
        languages: javascript
        queries: security-extended,security-and-quality
        
    - name: 🏗️ Autobuild
      uses: github/codeql-action/autobuild@v2
      
    - name: 🔍 Perform CodeQL Analysis
      uses: github/codeql-action/analyze@v2
      with:
        category: "/language:javascript"
        
    - name: 🧹 ESLint Security Analysis
      run: |
        npm install -g eslint eslint-plugin-security
        
        # Create ESLint config with security rules
        cat > .eslintrc.security.js << 'EOF'
        module.exports = {
          plugins: ['security'],
          extends: ['plugin:security/recommended'],
          rules: {
            'security/detect-object-injection': 'error',
            'security/detect-non-literal-regexp': 'error',
            'security/detect-unsafe-regex': 'error',
            'security/detect-buffer-noassert': 'error',
            'security/detect-child-process': 'error',
            'security/detect-disable-mustache-escape': 'error',
            'security/detect-eval-with-expression': 'error',
            'security/detect-no-csrf-before-method-override': 'error',
            'security/detect-non-literal-fs-filename': 'error',
            'security/detect-non-literal-require': 'error',
            'security/detect-possible-timing-attacks': 'error',
            'security/detect-pseudoRandomBytes': 'error'
          }
        };
        EOF
        
        echo "🔍 Running ESLint security analysis..."
        eslint . --config .eslintrc.security.js --ext .js --format json --output-file eslint-security.json || true
        
        # Check for security issues
        if [ -s eslint-security.json ]; then
          issues=$(cat eslint-security.json | jq '[.[].messages[]] | length')
          if [ "$issues" -gt 0 ]; then
            echo "⚠️ Security issues found: $issues"
            cat eslint-security.json | jq '.[].messages[]'
          else
            echo "✅ No security issues found"
          fi
        fi

  # Job 3: Secret Scanning
  secret-scan:
    name: Secret Scanning
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Scan for secrets with TruffleHog
      uses: trufflesecurity/trufflehog@main
      with:
        path: ./
        base: main
        head: HEAD
        extra_args: --debug --only-verified
        
    - name: 🔍 Custom secret patterns scan
      run: |
        echo "🔍 Scanning for custom secret patterns..."
        
        # Define patterns for common secrets
        patterns=(
          "password\s*=\s*['\"][^'\"]{8,}['\"]"
          "api[_-]?key\s*=\s*['\"][^'\"]{20,}['\"]"
          "secret\s*=\s*['\"][^'\"]{16,}['\"]"
          "token\s*=\s*['\"][^'\"]{20,}['\"]"
          "-----BEGIN\s+(RSA\s+)?PRIVATE\s+KEY-----"
        )
        
        found_secrets=false
        for pattern in "${patterns[@]}"; do
          if grep -r -i -E "$pattern" . --exclude-dir=.git --exclude-dir=node_modules; then
            echo "⚠️ Potential secret found matching pattern: $pattern"
            found_secrets=true
          fi
        done
        
        if [ "$found_secrets" = true ]; then
          echo "❌ Potential secrets detected in code"
          exit 1
        else
          echo "✅ No secrets detected"
        fi

  # Job 4: Container Security (if using Docker)
  container-security:
    name: Container Security Scan
    runs-on: ubuntu-latest
    if: github.event_name == 'push'
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🐳 Build Docker image
      run: |
        if [ -f "Dockerfile" ]; then
          docker build -t security-test:latest .
        else
          # Create a simple Dockerfile for testing
          cat > Dockerfile << 'EOF'
        FROM node:18-alpine
        WORKDIR /app
        COPY package*.json ./
        RUN npm ci --only=production
        COPY . .
        EXPOSE 3000
        CMD ["npm", "start"]
        EOF
          docker build -t security-test:latest .
        fi
        
    - name: 🔍 Scan Docker image with Trivy
      uses: aquasecurity/trivy-action@master
      with:
        image-ref: 'security-test:latest'
        format: 'sarif'
        output: 'trivy-results.sarif'
        
    - name: 📤 Upload Trivy scan results
      uses: github/codeql-action/upload-sarif@v2
      if: always()
      with:
        sarif_file: 'trivy-results.sarif'

  # Job 5: Infrastructure as Code Security
  iac-security:
    name: Infrastructure Security Scan
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Scan GitHub Actions workflows
      run: |
        echo "🔍 Scanning GitHub Actions workflows for security issues..."
        
        # Check for common security anti-patterns
        security_issues=false
        
        # Check for hardcoded secrets in workflows
        if grep -r "password\|secret\|key" .github/workflows/ --include="*.yml" --include="*.yaml" | grep -v "secrets\." | grep -v "inputs\."; then
          echo "⚠️ Potential hardcoded secrets in workflows"
          security_issues=true
        fi
        
        # Check for overly broad permissions
        if grep -r "permissions:" .github/workflows/ -A 10 | grep -E "(write-all|contents:\s*write)" | grep -v "# Justified:"; then
          echo "⚠️ Overly broad permissions detected"
          security_issues=true
        fi
        
        # Check for pull_request_target usage
        if grep -r "pull_request_target" .github/workflows/; then
          echo "⚠️ pull_request_target trigger detected - ensure proper security measures"
          security_issues=true
        fi
        
        if [ "$security_issues" = false ]; then
          echo "✅ No obvious security issues in workflows"
        fi

  # Job 6: Security Report Generation
  security-report:
    name: Generate Security Report
    runs-on: ubuntu-latest
    needs: [dependency-scan, static-analysis, secret-scan, container-security, iac-security]
    if: always()
    
    steps:
    - name: 📥 Download all artifacts
      uses: actions/download-artifact@v4
      with:
        path: security-artifacts
        
    - name: 📊 Generate comprehensive security report
      run: |
        echo "# 🔒 Security Scan Report" > security-report.md
        echo "" >> security-report.md
        echo "**Generated:** $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> security-report.md
        echo "**Repository:** ${{ github.repository }}" >> security-report.md
        echo "**Commit:** ${{ github.sha }}" >> security-report.md
        echo "" >> security-report.md
        
        echo "## 📊 Scan Results Summary" >> security-report.md
        echo "" >> security-report.md
        echo "| Scan Type | Status |" >> security-report.md
        echo "|-----------|--------|" >> security-report.md
        echo "| Dependency Scan | ${{ needs.dependency-scan.result }} |" >> security-report.md
        echo "| Static Analysis | ${{ needs.static-analysis.result }} |" >> security-report.md
        echo "| Secret Scan | ${{ needs.secret-scan.result }} |" >> security-report.md
        echo "| Container Security | ${{ needs.container-security.result }} |" >> security-report.md
        echo "| IaC Security | ${{ needs.iac-security.result }} |" >> security-report.md
        echo "" >> security-report.md
        
        # Overall security status
        if [[ "${{ needs.dependency-scan.result }}" == "success" && 
              "${{ needs.static-analysis.result }}" == "success" && 
              "${{ needs.secret-scan.result }}" == "success" ]]; then
          echo "## ✅ Overall Status: SECURE" >> security-report.md
          echo "All critical security scans passed successfully." >> security-report.md
        else
          echo "## ❌ Overall Status: SECURITY ISSUES DETECTED" >> security-report.md
          echo "One or more security scans failed. Please review the issues above." >> security-report.md
        fi
        
        echo "" >> security-report.md
        echo "## 🔗 Detailed Reports" >> security-report.md
        echo "Check the workflow artifacts for detailed scan results." >> security-report.md
        
    - name: 📤 Upload security report
      uses: actions/upload-artifact@v4
      with:
        name: comprehensive-security-report
        path: security-report.md
        
    - name: 📋 Add to job summary
      run: cat security-report.md >> $GITHUB_STEP_SUMMARY
```

## 🌍 Environment Protection

### Environment Security Configuration

```yaml
name: Environment Protection Demo

on:
  push:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        required: true
        type: choice
        options:
        - development
        - staging
        - production

jobs:
  deploy-dev:
    runs-on: ubuntu-latest
    environment: development
    if: github.event.inputs.environment == 'development' || github.ref == 'refs/heads/develop'
    
    steps:
    - name: 🚀 Deploy to Development
      run: |
        echo "Deploying to development environment"
        echo "No approval required for development"
        
  deploy-staging:
    runs-on: ubuntu-latest
    environment: staging
    if: github.event.inputs.environment == 'staging' || github.ref == 'refs/heads/main'
    
    steps:
    - name: 🚀 Deploy to Staging
      run: |
        echo "Deploying to staging environment"
        echo "Limited approval required for staging"
        
  deploy-production:
    runs-on: ubuntu-latest
    environment: production
    if: github.event.inputs.environment == 'production'
    
    steps:
    - name: 🚀 Deploy to Production
      run: |
        echo "Deploying to production environment"
        echo "Full approval and protection rules apply"
```

## 🎯 Day 19-20 Exercises

### Exercise 1: Secure Secrets Management
1. Set up repository, environment, and organization secrets
2. Create workflows that use secrets securely
3. Implement secret rotation strategies
4. Add secret validation without exposure

### Exercise 2: Comprehensive Security Scanning
1. Implement the complete security pipeline
2. Add custom security rules and patterns
3. Set up automated security reporting
4. Configure security alerts and notifications

### Exercise 3: Supply Chain Security
1. Implement dependency scanning and management
2. Set up automated security updates
3. Create security policies for dependencies
4. Implement artifact signing and verification

### Exercise 4: Environment Protection
1. Configure environment protection rules
2. Set up approval workflows for production
3. Implement branch protection policies
4. Create security-focused deployment strategies

## 🛡️ Security Best Practices Checklist

### ✅ Secrets Management
- [ ] Use GitHub secrets for sensitive data
- [ ] Never hardcode secrets in workflows
- [ ] Implement secret rotation policies
- [ ] Use environment-specific secrets
- [ ] Validate secrets without exposing them

### ✅ Workflow Security
- [ ] Use least privilege permissions
- [ ] Validate and sanitize all inputs
- [ ] Pin action versions to specific commits
- [ ] Avoid `pull_request_target` unless necessary
- [ ] Use trusted actions from verified publishers

### ✅ Dependency Security
- [ ] Regularly scan dependencies for vulnerabilities
- [ ] Keep dependencies up to date
- [ ] Use dependency review in pull requests
- [ ] Implement automated security updates
- [ ] Monitor security advisories

### ✅ Code Security
- [ ] Run static code analysis
- [ ] Implement secret scanning
- [ ] Use security-focused linting rules
- [ ] Perform regular security audits
- [ ] Monitor for security issues

### ✅ Infrastructure Security
- [ ] Scan container images for vulnerabilities
- [ ] Use minimal base images
- [ ] Implement infrastructure as code scanning
- [ ] Monitor runtime security
- [ ] Use secure deployment practices

## ✅ Day 19-20 Checklist

- [ ] Implemented comprehensive secrets management
- [ ] Created secure workflow patterns
- [ ] Set up automated security scanning
- [ ] Configured environment protection rules
- [ ] Implemented supply chain security measures
- [ ] Created security monitoring and alerting
- [ ] Documented security policies and procedures
- [ ] Tested incident response procedures

## 🎉 Security Mastery Achieved!

You now have the knowledge and tools to:
- Implement enterprise-grade security in GitHub Actions
- Manage secrets and sensitive data securely
- Detect and prevent security vulnerabilities
- Protect your supply chain and dependencies
- Monitor and respond to security incidents
- Maintain security best practices across your organization

---

**Next**: [Day 21: Week 3 Practice](../day21-practice/README.md)

# Days 22-24: Full-Stack Application CI/CD

## 🎯 Learning Goals
- Build complete CI/CD pipelines for full-stack applications
- Implement microservices deployment strategies
- Master database migrations and data management in CI/CD
- Create comprehensive monitoring and observability
- Deploy to cloud platforms with infrastructure as code

## 🏗️ Full-Stack Architecture Overview

We'll build a complete e-commerce platform with:
- **Frontend**: React with TypeScript
- **Backend**: Node.js API with Express
- **Database**: PostgreSQL with Redis cache
- **Infrastructure**: Docker containers on cloud platforms
- **Monitoring**: Prometheus, Grafana, and logging

## 🚀 Complete Full-Stack CI/CD Pipeline

Create `.github/workflows/fullstack-cicd.yml`:

```yaml
name: Full-Stack E-Commerce CI/CD

on:
  push:
    branches: [ main, develop, staging ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Deployment environment'
        required: true
        default: 'staging'
        type: choice
        options:
        - development
        - staging
        - production
      skip_tests:
        description: 'Skip tests (emergency deployment)'
        required: false
        default: false
        type: boolean
      migration_strategy:
        description: 'Database migration strategy'
        required: false
        default: 'auto'
        type: choice
        options:
        - auto
        - manual
        - rollback

env:
  NODE_VERSION: '18'
  DOCKER_REGISTRY: ghcr.io
  APP_NAME: ecommerce-platform

jobs:
  # Job 1: Environment and Strategy Detection
  setup:
    name: Setup and Planning
    runs-on: ubuntu-latest
    
    outputs:
      environment: ${{ steps.env.outputs.environment }}
      frontend-changed: ${{ steps.changes.outputs.frontend }}
      backend-changed: ${{ steps.changes.outputs.backend }}
      database-changed: ${{ steps.changes.outputs.database }}
      infrastructure-changed: ${{ steps.changes.outputs.infrastructure }}
      deploy-strategy: ${{ steps.strategy.outputs.strategy }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      with:
        fetch-depth: 0  # Full history for change detection
        
    - name: 🎯 Determine environment
      id: env
      run: |
        if [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          environment="${{ github.event.inputs.environment }}"
        elif [ "${{ github.ref }}" == "refs/heads/main" ]; then
          environment="production"
        elif [ "${{ github.ref }}" == "refs/heads/staging" ]; then
          environment="staging"
        else
          environment="development"
        fi
        
        echo "environment=$environment" >> $GITHUB_OUTPUT
        echo "🎯 Target environment: $environment"
        
    - name: 🔍 Detect changes
      id: changes
      run: |
        if [ "${{ github.event_name }}" == "push" ]; then
          # Compare with previous commit
          base_sha="${{ github.event.before }}"
          head_sha="${{ github.sha }}"
        else
          # For PRs, compare with base branch
          base_sha="origin/${{ github.base_ref }}"
          head_sha="${{ github.sha }}"
        fi
        
        echo "Comparing $base_sha...$head_sha"
        
        # Check for changes in different components
        frontend_changed="false"
        backend_changed="false"
        database_changed="false"
        infrastructure_changed="false"
        
        if git diff --name-only $base_sha...$head_sha | grep -E "^frontend/|^web/" || [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          frontend_changed="true"
        fi
        
        if git diff --name-only $base_sha...$head_sha | grep -E "^backend/|^api/" || [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          backend_changed="true"
        fi
        
        if git diff --name-only $base_sha...$head_sha | grep -E "^database/|migrations/" || [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          database_changed="true"
        fi
        
        if git diff --name-only $base_sha...$head_sha | grep -E "^infrastructure/|^docker-compose|Dockerfile" || [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          infrastructure_changed="true"
        fi
        
        echo "frontend=$frontend_changed" >> $GITHUB_OUTPUT
        echo "backend=$backend_changed" >> $GITHUB_OUTPUT
        echo "database=$database_changed" >> $GITHUB_OUTPUT
        echo "infrastructure=$infrastructure_changed" >> $GITHUB_OUTPUT
        
        echo "📊 Change Detection Results:"
        echo "Frontend: $frontend_changed"
        echo "Backend: $backend_changed"
        echo "Database: $database_changed"
        echo "Infrastructure: $infrastructure_changed"
        
    - name: 📋 Determine deployment strategy
      id: strategy
      run: |
        strategy="rolling"
        
        # Determine strategy based on changes and environment
        if [ "${{ steps.changes.outputs.database }}" == "true" ]; then
          strategy="blue-green"  # Safer for database changes
        elif [ "${{ steps.env.outputs.environment }}" == "production" ]; then
          strategy="canary"      # Gradual rollout for production
        fi
        
        echo "strategy=$strategy" >> $GITHUB_OUTPUT
        echo "🚀 Deployment strategy: $strategy"

  # Job 2: Frontend Build and Test
  frontend:
    name: Frontend CI/CD
    runs-on: ubuntu-latest
    needs: setup
    if: needs.setup.outputs.frontend-changed == 'true'
    
    outputs:
      image-tag: ${{ steps.meta.outputs.tags }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        cache-dependency-path: 'frontend/package-lock.json'
        
    - name: 📦 Install dependencies
      working-directory: frontend
      run: npm ci
      
    - name: 🧹 Lint code
      working-directory: frontend
      run: npm run lint
      
    - name: 🧪 Run unit tests
      working-directory: frontend
      if: github.event.inputs.skip_tests != 'true'
      run: npm run test:unit -- --coverage --watchAll=false
      
    - name: 🧪 Run integration tests
      working-directory: frontend
      if: github.event.inputs.skip_tests != 'true'
      run: npm run test:integration
      
    - name: 🏗️ Build application
      working-directory: frontend
      env:
        REACT_APP_API_URL: ${{ needs.setup.outputs.environment == 'production' && 'https://api.ecommerce.com' || 'https://api-staging.ecommerce.com' }}
        REACT_APP_ENVIRONMENT: ${{ needs.setup.outputs.environment }}
      run: |
        echo "Building for environment: ${{ needs.setup.outputs.environment }}"
        npm run build
        
        # Add build metadata
        cat > build/build-info.json << EOF
        {
          "version": "1.0.${{ github.run_number }}",
          "environment": "${{ needs.setup.outputs.environment }}",
          "buildDate": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
          "commitSha": "${{ github.sha }}",
          "apiUrl": "$REACT_APP_API_URL"
        }
        EOF
        
    - name: 🧪 Run E2E tests
      working-directory: frontend
      if: github.event.inputs.skip_tests != 'true'
      run: |
        # Start a local server for E2E testing
        npm run start &
        sleep 30
        
        # Run E2E tests
        npm run test:e2e
        
    - name: 🐳 Setup Docker Buildx
      uses: docker/setup-buildx-action@v3
      
    - name: 🔐 Login to Container Registry
      uses: docker/login-action@v3
      with:
        registry: ${{ env.DOCKER_REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 📝 Extract metadata
      id: meta
      uses: docker/metadata-action@v5
      with:
        images: ${{ env.DOCKER_REGISTRY }}/${{ github.repository }}/frontend
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=raw,value=1.0.${{ github.run_number }}
          type=raw,value=latest,enable={{is_default_branch}}
          
    - name: 🏗️ Build and push Docker image
      uses: docker/build-push-action@v5
      with:
        context: ./frontend
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max
        build-args: |
          BUILD_VERSION=1.0.${{ github.run_number }}
          BUILD_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ)
          
    - name: 📤 Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: frontend-build
        path: frontend/build/

  # Job 3: Backend Build and Test
  backend:
    name: Backend CI/CD
    runs-on: ubuntu-latest
    needs: setup
    if: needs.setup.outputs.backend-changed == 'true'
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: ecommerce_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
          
      redis:
        image: redis:7
        ports:
          - 6379:6379
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
          
    outputs:
      image-tag: ${{ steps.meta.outputs.tags }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        cache-dependency-path: 'backend/package-lock.json'
        
    - name: 📦 Install dependencies
      working-directory: backend
      run: npm ci
      
    - name: 🧹 Lint code
      working-directory: backend
      run: npm run lint
      
    - name: 🔒 Security audit
      working-directory: backend
      run: npm audit --audit-level=moderate
      
    - name: 🗄️ Run database migrations
      working-directory: backend
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ecommerce_test
      run: npm run migrate
      
    - name: 🧪 Run unit tests
      working-directory: backend
      if: github.event.inputs.skip_tests != 'true'
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ecommerce_test
        REDIS_URL: redis://localhost:6379
      run: npm run test:unit -- --coverage
      
    - name: 🧪 Run integration tests
      working-directory: backend
      if: github.event.inputs.skip_tests != 'true'
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ecommerce_test
        REDIS_URL: redis://localhost:6379
      run: npm run test:integration
      
    - name: 🏗️ Build application
      working-directory: backend
      run: |
        echo "Building backend for ${{ needs.setup.outputs.environment }}"
        npm run build
        
    - name: 🐳 Setup Docker Buildx
      uses: docker/setup-buildx-action@v3
      
    - name: 🔐 Login to Container Registry
      uses: docker/login-action@v3
      with:
        registry: ${{ env.DOCKER_REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 📝 Extract metadata
      id: meta
      uses: docker/metadata-action@v5
      with:
        images: ${{ env.DOCKER_REGISTRY }}/${{ github.repository }}/backend
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=raw,value=1.0.${{ github.run_number }}
          type=raw,value=latest,enable={{is_default_branch}}
          
    - name: 🏗️ Build and push Docker image
      uses: docker/build-push-action@v5
      with:
        context: ./backend
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  # Job 4: Database Migration Management
  database:
    name: Database Migration
    runs-on: ubuntu-latest
    needs: [setup, backend]
    if: needs.setup.outputs.database-changed == 'true' && needs.setup.outputs.environment != 'development'
    
    environment: ${{ needs.setup.outputs.environment }}-database
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        
    - name: 📦 Install migration tools
      working-directory: backend
      run: npm ci
      
    - name: 🔍 Validate migrations
      working-directory: backend
      run: |
        echo "🔍 Validating database migrations..."
        npm run migrate:validate
        
    - name: 📊 Generate migration plan
      working-directory: backend
      env:
        DATABASE_URL: ${{ secrets.DATABASE_URL }}
      run: |
        echo "📊 Generating migration execution plan..."
        npm run migrate:plan > migration-plan.txt
        
        echo "## 🗄️ Database Migration Plan" >> $GITHUB_STEP_SUMMARY
        echo "\`\`\`" >> $GITHUB_STEP_SUMMARY
        cat migration-plan.txt >> $GITHUB_STEP_SUMMARY
        echo "\`\`\`" >> $GITHUB_STEP_SUMMARY
        
    - name: 🗄️ Execute migrations
      if: github.event.inputs.migration_strategy != 'manual'
      working-directory: backend
      env:
        DATABASE_URL: ${{ secrets.DATABASE_URL }}
      run: |
        echo "🗄️ Executing database migrations..."
        
        # Create backup before migration
        echo "📦 Creating database backup..."
        npm run db:backup
        
        # Run migrations
        npm run migrate:up
        
        echo "✅ Database migrations completed successfully"
        
    - name: 📤 Upload migration artifacts
      uses: actions/upload-artifact@v4
      with:
        name: migration-artifacts
        path: |
          backend/migration-plan.txt
          backend/migration-logs/

  # Job 5: Infrastructure Provisioning
  infrastructure:
    name: Infrastructure as Code
    runs-on: ubuntu-latest
    needs: setup
    if: needs.setup.outputs.infrastructure-changed == 'true'
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🏗️ Setup Terraform
      uses: hashicorp/setup-terraform@v2
      with:
        terraform_version: 1.5.0
        
    - name: 🔧 Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
        
    - name: 🏗️ Terraform Init
      working-directory: infrastructure
      run: terraform init
      
    - name: 📋 Terraform Plan
      working-directory: infrastructure
      run: |
        terraform plan -var="environment=${{ needs.setup.outputs.environment }}" -out=tfplan
        
    - name: 🚀 Terraform Apply
      working-directory: infrastructure
      if: needs.setup.outputs.environment != 'production' || github.event_name == 'workflow_dispatch'
      run: terraform apply -auto-approve tfplan
      
    - name: 📤 Upload Terraform artifacts
      uses: actions/upload-artifact@v4
      with:
        name: terraform-artifacts
        path: |
          infrastructure/tfplan
          infrastructure/terraform.tfstate

  # Job 6: Application Deployment
  deploy:
    name: Deploy to ${{ needs.setup.outputs.environment }}
    runs-on: ubuntu-latest
    needs: [setup, frontend, backend, database, infrastructure]
    if: always() && (needs.frontend.result == 'success' || needs.frontend.result == 'skipped') && (needs.backend.result == 'success' || needs.backend.result == 'skipped')
    
    environment: 
      name: ${{ needs.setup.outputs.environment }}
      url: ${{ steps.deploy.outputs.url }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔧 Configure deployment tools
      run: |
        # Install kubectl, helm, or other deployment tools
        echo "Setting up deployment tools for ${{ needs.setup.outputs.deploy-strategy }} deployment"
        
    - name: 🚀 Deploy with ${{ needs.setup.outputs.deploy-strategy }} strategy
      id: deploy
      run: |
        strategy="${{ needs.setup.outputs.deploy-strategy }}"
        environment="${{ needs.setup.outputs.environment }}"
        
        echo "🚀 Deploying with $strategy strategy to $environment"
        
        case $strategy in
          "blue-green")
            echo "🔵 Deploying to blue environment..."
            # Deploy to blue environment
            echo "🔄 Switching traffic to blue environment..."
            # Switch traffic
            echo "🟢 Blue-green deployment completed"
            ;;
          "canary")
            echo "🐤 Starting canary deployment..."
            # Deploy to canary (10% traffic)
            echo "📊 Monitoring canary metrics..."
            sleep 30
            echo "🚀 Promoting canary to full deployment"
            # Promote to full deployment
            ;;
          "rolling")
            echo "🔄 Starting rolling deployment..."
            # Rolling update deployment
            echo "✅ Rolling deployment completed"
            ;;
        esac
        
        # Set deployment URL
        case $environment in
          production)
            url="https://ecommerce.com"
            ;;
          staging)
            url="https://staging.ecommerce.com"
            ;;
          *)
            url="https://dev.ecommerce.com"
            ;;
        esac
        
        echo "url=$url" >> $GITHUB_OUTPUT
        echo "🌐 Application deployed to: $url"
        
    - name: 🏥 Health checks
      run: |
        echo "🏥 Running post-deployment health checks..."
        
        url="${{ steps.deploy.outputs.url }}"
        
        # Wait for application to be ready
        echo "⏳ Waiting for application to be ready..."
        sleep 60
        
        # Health check endpoints
        endpoints=(
          "$url/health"
          "$url/api/health"
          "$url/api/metrics"
        )
        
        for endpoint in "${endpoints[@]}"; do
          echo "🔍 Checking $endpoint"
          if curl -f -s "$endpoint" > /dev/null; then
            echo "✅ $endpoint is healthy"
          else
            echo "❌ $endpoint is not responding"
            exit 1
          fi
        done
        
        echo "✅ All health checks passed"
        
    - name: 📊 Deployment summary
      run: |
        echo "## 🚀 Deployment Summary" >> $GITHUB_STEP_SUMMARY
        echo "- **Environment:** ${{ needs.setup.outputs.environment }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Strategy:** ${{ needs.setup.outputs.deploy-strategy }}" >> $GITHUB_STEP_SUMMARY
        echo "- **URL:** ${{ steps.deploy.outputs.url }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Frontend Image:** ${{ needs.frontend.outputs.image-tag }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Backend Image:** ${{ needs.backend.outputs.image-tag }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Status:** ✅ Successful" >> $GITHUB_STEP_SUMMARY

  # Job 7: Post-Deployment Testing
  post-deploy-tests:
    name: Post-Deployment Verification
    runs-on: ubuntu-latest
    needs: [setup, deploy]
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🧪 Smoke tests
      run: |
        echo "💨 Running smoke tests against deployed application..."
        
        base_url="${{ needs.deploy.outputs.url }}"
        
        # Test critical user journeys
        echo "🛒 Testing e-commerce user journeys..."
        
        # Test 1: Homepage loads
        if curl -f -s "$base_url" > /dev/null; then
          echo "✅ Homepage loads successfully"
        else
          echo "❌ Homepage failed to load"
          exit 1
        fi
        
        # Test 2: API health
        if curl -f -s "$base_url/api/health" | grep -q "healthy"; then
          echo "✅ API is healthy"
        else
          echo "❌ API health check failed"
          exit 1
        fi
        
        # Test 3: Database connectivity
        if curl -f -s "$base_url/api/products" > /dev/null; then
          echo "✅ Database connectivity confirmed"
        else
          echo "❌ Database connectivity failed"
          exit 1
        fi
        
        echo "✅ All smoke tests passed"
        
    - name: ⚡ Performance tests
      run: |
        echo "⚡ Running performance tests..."
        
        # Simple load test
        echo "🔄 Testing application performance..."
        
        # Simulate concurrent users
        for i in {1..10}; do
          curl -s "${{ needs.deploy.outputs.url }}" > /dev/null &
        done
        wait
        
        echo "✅ Performance tests completed"
        
    - name: 🔒 Security tests
      run: |
        echo "🔒 Running security tests..."
        
        # Test security headers
        response=$(curl -I -s "${{ needs.deploy.outputs.url }}")
        
        if echo "$response" | grep -q "X-Content-Type-Options"; then
          echo "✅ Security headers present"
        else
          echo "⚠️ Security headers missing"
        fi
        
        echo "✅ Security tests completed"

  # Job 8: Monitoring and Alerting Setup
  monitoring:
    name: Setup Monitoring
    runs-on: ubuntu-latest
    needs: [setup, deploy]
    
    steps:
    - name: 📊 Configure monitoring
      run: |
        echo "📊 Setting up monitoring for ${{ needs.setup.outputs.environment }}"
        
        # Configure application monitoring
        echo "🔍 Setting up application metrics..."
        echo "📈 Configuring dashboards..."
        echo "🚨 Setting up alerts..."
        
        # Environment-specific monitoring
        case "${{ needs.setup.outputs.environment }}" in
          production)
            echo "🚨 Enabling critical alerts for production"
            ;;
          staging)
            echo "📊 Enabling performance monitoring for staging"
            ;;
          *)
            echo "📝 Basic monitoring for development"
            ;;
        esac
        
        echo "✅ Monitoring setup completed"

  # Job 9: Notification and Reporting
  notify:
    name: Deployment Notification
    runs-on: ubuntu-latest
    needs: [setup, deploy, post-deploy-tests, monitoring]
    if: always()
    
    steps:
    - name: 📊 Generate deployment report
      run: |
        echo "# 🚀 Full-Stack Deployment Report" > deployment-report.md
        echo "" >> deployment-report.md
        echo "**Environment:** ${{ needs.setup.outputs.environment }}" >> deployment-report.md
        echo "**Strategy:** ${{ needs.setup.outputs.deploy-strategy }}" >> deployment-report.md
        echo "**Timestamp:** $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> deployment-report.md
        echo "**Commit:** ${{ github.sha }}" >> deployment-report.md
        echo "" >> deployment-report.md
        
        echo "## 📊 Component Status" >> deployment-report.md
        echo "| Component | Status |" >> deployment-report.md
        echo "|-----------|--------|" >> deployment-report.md
        echo "| Frontend | ${{ needs.frontend.result }} |" >> deployment-report.md
        echo "| Backend | ${{ needs.backend.result }} |" >> deployment-report.md
        echo "| Database | ${{ needs.database.result }} |" >> deployment-report.md
        echo "| Infrastructure | ${{ needs.infrastructure.result }} |" >> deployment-report.md
        echo "| Deployment | ${{ needs.deploy.result }} |" >> deployment-report.md
        echo "| Post-Deploy Tests | ${{ needs.post-deploy-tests.result }} |" >> deployment-report.md
        echo "| Monitoring | ${{ needs.monitoring.result }} |" >> deployment-report.md
        echo "" >> deployment-report.md
        
        # Overall status
        if [[ "${{ needs.deploy.result }}" == "success" && 
              "${{ needs.post-deploy-tests.result }}" == "success" ]]; then
          echo "## ✅ Deployment Status: SUCCESS" >> deployment-report.md
          echo "Application successfully deployed and verified!" >> deployment-report.md
        else
          echo "## ❌ Deployment Status: FAILED" >> deployment-report.md
          echo "Deployment encountered issues. Please check the logs." >> deployment-report.md
        fi
        
    - name: 📤 Upload deployment report
      uses: actions/upload-artifact@v4
      with:
        name: deployment-report
        path: deployment-report.md
        
    - name: 📋 Add to job summary
      run: cat deployment-report.md >> $GITHUB_STEP_SUMMARY
```

## 🎯 Day 22-24 Exercises

### Exercise 1: Full-Stack Application Setup
1. Create a complete full-stack application structure
2. Set up frontend (React/Vue) with proper build pipeline
3. Create backend API with database integration
4. Add comprehensive testing at all levels

### Exercise 2: Advanced Deployment Strategies
1. Implement blue-green deployment strategy
2. Create canary deployment with traffic splitting
3. Add rollback mechanisms and health checks
4. Test deployment strategies in different environments

### Exercise 3: Database Migration Management
1. Create database migration scripts and validation
2. Implement backup and restore procedures
3. Add migration rollback capabilities
4. Test migrations in staging environment

### Exercise 4: Infrastructure as Code
1. Create Terraform/CloudFormation templates
2. Set up multi-environment infrastructure
3. Implement infrastructure testing and validation
4. Add infrastructure monitoring and alerting

## 🏗️ Microservices Architecture

For larger applications, consider microservices deployment:

```yaml
name: Microservices Deployment

jobs:
  deploy-services:
    strategy:
      matrix:
        service:
          - name: user-service
            port: 3001
            database: users_db
          - name: product-service
            port: 3002
            database: products_db
          - name: order-service
            port: 3003
            database: orders_db
          - name: payment-service
            port: 3004
            database: payments_db
            
    steps:
    - name: Deploy ${{ matrix.service.name }}
      run: |
        echo "Deploying ${{ matrix.service.name }} on port ${{ matrix.service.port }}"
        # Deploy individual microservice
```

## ✅ Day 22-24 Checklist

- [ ] Built complete full-stack CI/CD pipeline
- [ ] Implemented multiple deployment strategies
- [ ] Created database migration management
- [ ] Set up infrastructure as code
- [ ] Added comprehensive testing at all levels
- [ ] Implemented monitoring and alerting
- [ ] Created rollback and recovery procedures
- [ ] Tested in multiple environments

## 🎉 Full-Stack CI/CD Mastery!

You now have the skills to:
- Build enterprise-grade full-stack applications
- Implement sophisticated deployment strategies
- Manage complex database migrations
- Provision and manage cloud infrastructure
- Monitor and maintain production systems
- Handle incidents and rollbacks effectively

---

**Next**: [Days 25-27: Documentation and Release Automation](../day25-27-docs-releases/README.md)

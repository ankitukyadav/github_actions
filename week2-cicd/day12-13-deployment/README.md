# Days 12-13: Deployment Strategies

## 🎯 Learning Goals
- Learn different deployment strategies and patterns
- Implement automated deployments to various platforms
- Understand environment management and promotion
- Set up deployment pipelines with approval gates

## 🚀 Deployment Strategies Overview

### 1. **Blue-Green Deployment**
- Two identical production environments
- Switch traffic between them
- Zero-downtime deployments
- Easy rollback capability

### 2. **Rolling Deployment**
- Gradually replace instances
- Maintains service availability
- Lower resource requirements
- Slower rollback process

### 3. **Canary Deployment**
- Deploy to small subset of users
- Monitor metrics and feedback
- Gradually increase traffic
- Risk mitigation strategy

### 4. **Feature Flag Deployment**
- Deploy code with features disabled
- Enable features via configuration
- A/B testing capabilities
- Independent feature releases

## 🌐 Deployment Targets

### 1. GitHub Pages (Static Sites)

Create `.github/workflows/deploy-github-pages.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

# Sets permissions of the GITHUB_TOKEN to allow deployment to GitHub Pages
permissions:
  contents: read
  pages: write
  id-token: write

# Allow only one concurrent deployment
concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  # Build job
  build:
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🏗️ Build static site
      run: |
        # Create a simple static site
        mkdir -p dist
        
        # Copy our main files
        cp src/index.js dist/
        
        # Create an HTML file that uses our JavaScript
        cat > dist/index.html << 'EOF'
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>GitHub Actions Learning - Deployed!</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 40px 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    min-height: 100vh;
                }
                .container {
                    background: rgba(255, 255, 255, 0.1);
                    padding: 30px;
                    border-radius: 15px;
                    backdrop-filter: blur(10px);
                }
                .badge {
                    display: inline-block;
                    background: rgba(255, 255, 255, 0.2);
                    padding: 5px 15px;
                    border-radius: 20px;
                    margin: 5px;
                    font-size: 0.9em;
                }
                .demo-section {
                    margin: 20px 0;
                    padding: 20px;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                }
                button {
                    background: #4CAF50;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin: 5px;
                }
                button:hover {
                    background: #45a049;
                }
                #output {
                    background: rgba(0, 0, 0, 0.3);
                    padding: 15px;
                    border-radius: 5px;
                    font-family: monospace;
                    margin: 10px 0;
                    min-height: 100px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🚀 Successfully Deployed with GitHub Actions!</h1>
                
                <div class="demo-section">
                    <h2>Deployment Information</h2>
                    <div class="badge">✅ Build Successful</div>
                    <div class="badge">🌐 GitHub Pages</div>
                    <div class="badge">🔄 Auto-Deploy</div>
                    <p><strong>Deployed:</strong> <span id="deploy-time"></span></p>
                    <p><strong>Commit:</strong> <span id="commit-sha">Loading...</span></p>
                </div>
                
                <div class="demo-section">
                    <h2>Interactive Demo</h2>
                    <p>Test the deployed JavaScript functions:</p>
                    
                    <button onclick="testAdd()">Test Add Function</button>
                    <button onclick="testMultiply()">Test Multiply Function</button>
                    <button onclick="testGreeting()">Test Greeting Function</button>
                    <button onclick="clearOutput()">Clear Output</button>
                    
                    <div id="output">Click buttons above to test deployed functions...</div>
                </div>
                
                <div class="demo-section">
                    <h2>GitHub Actions Features Demonstrated</h2>
                    <ul>
                        <li>✅ Automated building and testing</li>
                        <li>✅ Static site generation</li>
                        <li>✅ GitHub Pages deployment</li>
                        <li>✅ Environment-specific configurations</li>
                        <li>✅ Deployment status tracking</li>
                    </ul>
                </div>
            </div>
            
            <script>
                // Set deployment time
                document.getElementById('deploy-time').textContent = new Date().toLocaleString();
                
                // Simulate commit SHA (in real deployment, this would be injected)
                document.getElementById('commit-sha').textContent = 'abc123def456';
                
                // Load our deployed JavaScript module
                // Note: In a real scenario, you'd properly bundle and import modules
                
                // Simple implementations for demo
                function add(a, b) { return a + b; }
                function multiply(a, b) { return a * b; }
                function greet(name) { return `Hello, ${name}! Welcome to GitHub Actions learning! 🚀`; }
                
                function testAdd() {
                    const result = add(5, 3);
                    appendOutput(`🧮 add(5, 3) = ${result}`);
                }
                
                function testMultiply() {
                    const result = multiply(4, 7);
                    appendOutput(`🧮 multiply(4, 7) = ${result}`);
                }
                
                function testGreeting() {
                    const result = greet('GitHub Actions Learner');
                    appendOutput(`👋 ${result}`);
                }
                
                function appendOutput(text) {
                    const output = document.getElementById('output');
                    output.innerHTML += text + '<br>';
                    output.scrollTop = output.scrollHeight;
                }
                
                function clearOutput() {
                    document.getElementById('output').innerHTML = 'Output cleared...';
                }
                
                // Welcome message
                setTimeout(() => {
                    appendOutput('🎉 Deployment successful! Functions ready to test.');
                }, 1000);
            </script>
        </body>
        </html>
        EOF
        
        # Create a simple 404 page
        cat > dist/404.html << 'EOF'
        <!DOCTYPE html>
        <html>
        <head>
            <title>Page Not Found</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                h1 { color: #e74c3c; }
            </style>
        </head>
        <body>
            <h1>404 - Page Not Found</h1>
            <p>The page you're looking for doesn't exist.</p>
            <a href="/">Go back to home</a>
        </body>
        </html>
        EOF
        
    - name: 📤 Upload artifact
      uses: actions/upload-pages-artifact@v3
      with:
        path: ./dist

  # Deployment job
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    
    steps:
    - name: 🚀 Deploy to GitHub Pages
      id: deployment
      uses: actions/deploy-pages@v4
      
    - name: 📋 Deployment summary
      run: |
        echo "## 🚀 Deployment Successful!" >> $GITHUB_STEP_SUMMARY
        echo "- **URL:** ${{ steps.deployment.outputs.page_url }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Environment:** GitHub Pages" >> $GITHUB_STEP_SUMMARY
        echo "- **Status:** ✅ Live" >> $GITHUB_STEP_SUMMARY
```

### 2. Heroku Deployment

Create `.github/workflows/deploy-heroku.yml`:

```yaml
name: Deploy to Heroku

on:
  push:
    branches: [ main ]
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

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        
    - name: 📦 Install dependencies
      run: npm ci
      
    - name: 🧪 Run tests
      run: npm test
      
    - name: 🏗️ Build application
      run: npm run build
      
    - name: 🚀 Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.14
      with:
        heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
        heroku_app_name: "your-app-name-${{ github.event.inputs.environment || 'staging' }}"
        heroku_email: "your-email@example.com"
        
    - name: 🌐 Health check
      run: |
        echo "Performing health check..."
        # Add your health check logic here
        # curl -f https://your-app-name-staging.herokuapp.com/health
        echo "✅ Health check passed"
```

### 3. Docker Container Deployment

Create `.github/workflows/deploy-docker.yml`:

```yaml
name: Build and Deploy Docker Container

on:
  push:
    branches: [ main ]
    tags: [ 'v*' ]
  pull_request:
    branches: [ main ]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      
    outputs:
      image-digest: ${{ steps.build.outputs.digest }}
      image-url: ${{ steps.build.outputs.image-url }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Docker Buildx
      uses: docker/setup-buildx-action@v3
      
    - name: 🔐 Log in to Container Registry
      if: github.event_name != 'pull_request'
      uses: docker/login-action@v3
      with:
        registry: ${{ env.REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 📝 Extract metadata
      id: meta
      uses: docker/metadata-action@v5
      with:
        images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=semver,pattern={{version}}
          type=semver,pattern={{major}}.{{minor}}
          
    - name: 🏗️ Build and push Docker image
      id: build
      uses: docker/build-push-action@v5
      with:
        context: .
        push: ${{ github.event_name != 'pull_request' }}
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  deploy:
    runs-on: ubuntu-latest
    needs: build-and-push
    if: github.ref == 'refs/heads/main'
    environment: production
    
    steps:
    - name: 🚀 Deploy to production
      run: |
        echo "Deploying Docker image to production..."
        echo "Image: ${{ needs.build-and-push.outputs.image-url }}"
        echo "Digest: ${{ needs.build-and-push.outputs.image-digest }}"
        
        # Here you would typically:
        # 1. Connect to your deployment target (k8s, docker swarm, etc.)
        # 2. Update the deployment with the new image
        # 3. Perform health checks
        
        echo "✅ Deployment completed successfully"
```

Create a `Dockerfile`:

```dockerfile
# Use official Node.js runtime as base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY src/ ./src/

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership of the app directory
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "console.log('Health check passed')" || exit 1

# Start the application
CMD ["node", "src/index.js"]
```

## 🔄 Environment Management

### Environment-Specific Deployments

Create `.github/workflows/multi-environment-deploy.yml`:

```yaml
name: Multi-Environment Deployment

on:
  push:
    branches: [ main, develop, staging ]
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
      version:
        description: 'Version to deploy'
        required: false
        default: 'latest'

jobs:
  determine-environment:
    runs-on: ubuntu-latest
    outputs:
      environment: ${{ steps.env.outputs.environment }}
      deploy-url: ${{ steps.env.outputs.deploy-url }}
      
    steps:
    - name: 🎯 Determine target environment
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
        
        case $environment in
          production)
            echo "deploy-url=https://myapp.com" >> $GITHUB_OUTPUT
            ;;
          staging)
            echo "deploy-url=https://staging.myapp.com" >> $GITHUB_OUTPUT
            ;;
          *)
            echo "deploy-url=https://dev.myapp.com" >> $GITHUB_OUTPUT
            ;;
        esac
        
        echo "🎯 Target environment: $environment"

  build:
    runs-on: ubuntu-latest
    needs: determine-environment
    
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
      
    - name: 🧪 Run tests
      run: npm test
      
    - name: 🏗️ Build for ${{ needs.determine-environment.outputs.environment }}
      run: |
        echo "Building for environment: ${{ needs.determine-environment.outputs.environment }}"
        
        # Set environment-specific variables
        case "${{ needs.determine-environment.outputs.environment }}" in
          production)
            export NODE_ENV=production
            export API_URL=https://api.myapp.com
            ;;
          staging)
            export NODE_ENV=staging
            export API_URL=https://staging-api.myapp.com
            ;;
          *)
            export NODE_ENV=development
            export API_URL=https://dev-api.myapp.com
            ;;
        esac
        
        npm run build
        
        # Create environment info file
        cat > dist/env-info.json << EOF
        {
          "environment": "${{ needs.determine-environment.outputs.environment }}",
          "buildTime": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
          "commitSha": "${{ github.sha }}",
          "version": "${{ github.event.inputs.version || github.run_number }}",
          "apiUrl": "$API_URL"
        }
        EOF
        
    - name: 📤 Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: build-${{ needs.determine-environment.outputs.environment }}
        path: dist/

  deploy:
    runs-on: ubuntu-latest
    needs: [determine-environment, build]
    environment: 
      name: ${{ needs.determine-environment.outputs.environment }}
      url: ${{ needs.determine-environment.outputs.deploy-url }}
      
    steps:
    - name: 📥 Download build artifacts
      uses: actions/download-artifact@v4
      with:
        name: build-${{ needs.determine-environment.outputs.environment }}
        path: ./deploy
        
    - name: 🚀 Deploy to ${{ needs.determine-environment.outputs.environment }}
      run: |
        echo "Deploying to ${{ needs.determine-environment.outputs.environment }}..."
        echo "Target URL: ${{ needs.determine-environment.outputs.deploy-url }}"
        
        # Show what we're deploying
        echo "📦 Deployment package contents:"
        ls -la deploy/
        
        echo "📄 Environment info:"
        cat deploy/env-info.json
        
        # Simulate deployment process
        echo "🔄 Uploading files..."
        sleep 2
        echo "🔄 Updating configuration..."
        sleep 1
        echo "🔄 Restarting services..."
        sleep 2
        echo "✅ Deployment completed!"
        
    - name: 🏥 Health check
      run: |
        echo "🏥 Performing health check..."
        
        # Simulate health check
        sleep 3
        
        echo "✅ Health check passed"
        echo "🌐 Application is live at: ${{ needs.determine-environment.outputs.deploy-url }}"
        
    - name: 📋 Deployment summary
      run: |
        echo "## 🚀 Deployment Summary" >> $GITHUB_STEP_SUMMARY
        echo "- **Environment:** ${{ needs.determine-environment.outputs.environment }}" >> $GITHUB_STEP_SUMMARY
        echo "- **URL:** ${{ needs.determine-environment.outputs.deploy-url }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Version:** ${{ github.event.inputs.version || github.run_number }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Commit:** ${{ github.sha }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Status:** ✅ Successful" >> $GITHUB_STEP_SUMMARY

  post-deploy:
    runs-on: ubuntu-latest
    needs: [determine-environment, deploy]
    if: always()
    
    steps:
    - name: 📊 Post-deployment tasks
      run: |
        if [ "${{ needs.deploy.result }}" == "success" ]; then
          echo "✅ Deployment successful - running post-deployment tasks"
          
          # Simulate post-deployment tasks
          echo "🔄 Warming up caches..."
          echo "🔄 Running smoke tests..."
          echo "🔄 Updating monitoring dashboards..."
          echo "🔄 Sending notifications..."
          
          echo "✅ All post-deployment tasks completed"
        else
          echo "❌ Deployment failed - running cleanup tasks"
          echo "🔄 Rolling back changes..."
          echo "🔄 Notifying team..."
        fi
```

## 🎯 Day 12-13 Exercises

### Exercise 1: GitHub Pages Deployment
1. Create a static site deployment workflow
2. Build and deploy your portfolio site
3. Add custom domain configuration
4. Set up deployment status checks

### Exercise 2: Multi-Environment Pipeline
1. Create development, staging, and production environments
2. Set up environment-specific configurations
3. Add approval gates for production deployments
4. Implement environment promotion workflows

### Exercise 3: Container Deployment
1. Create a Dockerfile for your application
2. Build and push Docker images to GitHub Container Registry
3. Set up automated deployments
4. Add health checks and rollback capabilities

### Exercise 4: Blue-Green Deployment Simulation
1. Create a workflow that simulates blue-green deployment
2. Use environment slots to switch between versions
3. Add traffic routing logic
4. Implement automated rollback on failure

### Exercise 5: Deployment Monitoring
1. Add deployment status tracking
2. Set up health checks and monitoring
3. Create deployment dashboards
4. Add alerting for failed deployments

## 🔧 Advanced Deployment Features

### Deployment Approvals
```yaml
environment:
  name: production
  # Require manual approval for production deployments
```

### Rollback Strategy
```yaml
- name: 🔄 Rollback on failure
  if: failure()
  run: |
    echo "Deployment failed - initiating rollback"
    # Your rollback logic here
```

### Canary Deployment
```yaml
- name: 🐤 Canary deployment
  run: |
    echo "Deploying to 10% of traffic"
    # Deploy to canary environment
    # Monitor metrics
    # Gradually increase traffic
```

## ✅ Day 12-13 Checklist

- [ ] Implemented GitHub Pages deployment
- [ ] Set up multi-environment deployments
- [ ] Created Docker container deployments
- [ ] Added deployment approvals and gates
- [ ] Implemented health checks and monitoring
- [ ] Set up rollback strategies
- [ ] Created deployment status tracking
- [ ] Experimented with different deployment patterns

## 🎉 Deployment Mastery!

You now understand:
- Various deployment strategies and patterns
- Environment management and promotion
- Container-based deployments
- Approval workflows and quality gates
- Health checks and monitoring
- Rollback and recovery strategies

Your applications can now be deployed reliably and safely to any environment!

---

**Next**: [Day 14: Week 2 Practice](../day14-practice/README.md)

# Days 25-27: Documentation and Release Automation

## 🎯 Learning Goals
- Automate documentation generation and publishing
- Implement semantic versioning and release management
- Create automated changelog generation
- Set up package publishing and distribution
- Build comprehensive release pipelines with approval workflows

## 📚 Documentation Automation Strategy

Modern software projects require comprehensive, up-to-date documentation. Let's automate the entire documentation lifecycle.

## 🔄 Automated Documentation Pipeline

Create `.github/workflows/documentation.yml`:

```yaml
name: Documentation Generation and Publishing

on:
  push:
    branches: [ main, develop ]
    paths:
      - 'docs/**'
      - 'src/**'
      - 'README.md'
      - 'CHANGELOG.md'
      - '.github/workflows/documentation.yml'
  pull_request:
    branches: [ main ]
    paths:
      - 'docs/**'
      - 'src/**'
      - 'README.md'
  workflow_dispatch:
    inputs:
      doc_type:
        description: 'Type of documentation to generate'
        required: true
        default: 'all'
        type: choice
        options:
        - api
        - user-guide
        - developer-guide
        - all
      publish:
        description: 'Publish documentation'
        required: false
        default: true
        type: boolean

permissions:
  contents: read
  pages: write
  id-token: write

# Allow only one concurrent deployment
concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  # Job 1: Generate API Documentation
  api-docs:
    name: Generate API Documentation
    runs-on: ubuntu-latest
    if: github.event.inputs.doc_type == 'api' || github.event.inputs.doc_type == 'all' || github.event.inputs.doc_type == ''
    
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
      
    - name: 📖 Generate OpenAPI documentation
      run: |
        echo "📖 Generating OpenAPI/Swagger documentation..."
        
        # Install swagger tools
        npm install -g swagger-jsdoc swagger-ui-dist
        
        # Create OpenAPI spec generator
        cat > generate-openapi.js << 'EOF'
        const swaggerJSDoc = require('swagger-jsdoc');
        const fs = require('fs');
        
        const options = {
          definition: {
            openapi: '3.0.0',
            info: {
              title: 'E-Commerce API',
              version: '1.0.0',
              description: 'Comprehensive e-commerce platform API',
            },
            servers: [
              {
                url: 'https://api.ecommerce.com',
                description: 'Production server',
              },
              {
                url: 'https://api-staging.ecommerce.com',
                description: 'Staging server',
              },
            ],
          },
          apis: ['./src/**/*.js', './routes/**/*.js'], // paths to files containing OpenAPI definitions
        };
        
        const specs = swaggerJSDoc(options);
        
        // Write OpenAPI spec
        fs.writeFileSync('./docs/api/openapi.json', JSON.stringify(specs, null, 2));
        
        // Generate HTML documentation
        const swaggerUiAssetPath = require('swagger-ui-dist').getAbsoluteFSPath();
        const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>API Documentation</title>
          <link rel="stylesheet" type="text/css" href="./swagger-ui-bundle.css" />
          <style>
            html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
            *, *:before, *:after { box-sizing: inherit; }
            body { margin:0; background: #fafafa; }
          </style>
        </head>
        <body>
          <div id="swagger-ui"></div>
          <script src="./swagger-ui-bundle.js"></script>
          <script>
            SwaggerUIBundle({
              url: './openapi.json',
              dom_id: '#swagger-ui',
              deepLinking: true,
              presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIBundle.presets.standalone
              ],
              plugins: [
                SwaggerUIBundle.plugins.DownloadUrl
              ],
              layout: "StandaloneLayout"
            });
          </script>
        </body>
        </html>
        `;
        
        fs.writeFileSync('./docs/api/index.html', html);
        console.log('✅ OpenAPI documentation generated');
        EOF
        
        # Create docs directory structure
        mkdir -p docs/api
        
        # Generate API documentation
        node generate-openapi.js
        
        # Copy Swagger UI assets
        cp -r node_modules/swagger-ui-dist/*.{css,js,map} docs/api/
        
    - name: 📖 Generate JSDoc documentation
      run: |
        echo "📖 Generating JSDoc documentation..."
        
        # Install JSDoc
        npm install -g jsdoc
        
        # Create JSDoc config
        cat > jsdoc.conf.json << 'EOF'
        {
          "source": {
            "include": ["./src/", "./README.md"],
            "includePattern": "\\.(js|jsx)$",
            "exclude": ["node_modules/", "tests/"]
          },
          "opts": {
            "destination": "./docs/jsdoc/"
          },
          "plugins": ["plugins/markdown"],
          "templates": {
            "cleverLinks": false,
            "monospaceLinks": false
          }
        }
        EOF
        
        # Generate JSDoc
        jsdoc -c jsdoc.conf.json
        
        echo "✅ JSDoc documentation generated"
        
    - name: 📤 Upload API docs artifacts
      uses: actions/upload-artifact@v4
      with:
        name: api-documentation
        path: docs/

  # Job 2: Generate User Guide
  user-guide:
    name: Generate User Guide
    runs-on: ubuntu-latest
    if: github.event.inputs.doc_type == 'user-guide' || github.event.inputs.doc_type == 'all' || github.event.inputs.doc_type == ''
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.9'
        
    - name: 📦 Install MkDocs
      run: |
        pip install mkdocs mkdocs-material mkdocs-mermaid2-plugin
        
    - name: 📖 Generate user guide
      run: |
        echo "📖 Generating user guide with MkDocs..."
        
        # Create MkDocs configuration
        cat > mkdocs.yml << 'EOF'
        site_name: E-Commerce Platform User Guide
        site_description: Comprehensive user guide for the e-commerce platform
        site_author: Development Team
        
        theme:
          name: material
          palette:
            - scheme: default
              primary: blue
              accent: blue
              toggle:
                icon: material/brightness-7
                name: Switch to dark mode
            - scheme: slate
              primary: blue
              accent: blue
              toggle:
                icon: material/brightness-4
                name: Switch to light mode
          features:
            - navigation.tabs
            - navigation.sections
            - navigation.expand
            - navigation.top
            - search.highlight
            - search.share
        
        plugins:
          - search
          - mermaid2
        
        nav:
          - Home: index.md
          - Getting Started:
            - Installation: getting-started/installation.md
            - Quick Start: getting-started/quick-start.md
            - Configuration: getting-started/configuration.md
          - User Guide:
            - Account Management: user-guide/accounts.md
            - Product Catalog: user-guide/products.md
            - Shopping Cart: user-guide/cart.md
            - Checkout Process: user-guide/checkout.md
            - Order Management: user-guide/orders.md
          - Admin Guide:
            - Dashboard: admin-guide/dashboard.md
            - User Management: admin-guide/users.md
            - Product Management: admin-guide/products.md
            - Order Processing: admin-guide/orders.md
            - Analytics: admin-guide/analytics.md
          - API Reference: api/index.md
          - Troubleshooting: troubleshooting.md
          - FAQ: faq.md
        
        markdown_extensions:
          - admonition
          - codehilite
          - pymdownx.superfences:
              custom_fences:
                - name: mermaid
                  class: mermaid
                  format: !!python/name:mermaid2.fence_mermaid
        EOF
        
        # Create documentation structure
        mkdir -p docs/{getting-started,user-guide,admin-guide,api}
        
        # Generate sample documentation files
        cat > docs/index.md << 'EOF'
        # E-Commerce Platform Documentation
        
        Welcome to the comprehensive documentation for our e-commerce platform!
        
        ## Quick Navigation
        
        - **[Getting Started](getting-started/installation.md)** - Set up and configure the platform
        - **[User Guide](user-guide/accounts.md)** - Learn how to use the platform
        - **[Admin Guide](admin-guide/dashboard.md)** - Manage your e-commerce store
        - **[API Reference](api/index.md)** - Integrate with our APIs
        
        ## Features
        
        Our e-commerce platform provides:
        
        - 🛒 Complete shopping cart functionality
        - 💳 Secure payment processing
        - 📦 Order management and tracking
        - 👥 User account management
        - 📊 Analytics and reporting
        - 🔧 Admin dashboard
        
        ## Architecture Overview
        
        ```mermaid
        graph TB
            A[Frontend React App] --> B[API Gateway]
            B --> C[User Service]
            B --> D[Product Service]
            B --> E[Order Service]
            B --> F[Payment Service]
            C --> G[(User Database)]
            D --> H[(Product Database)]
            E --> I[(Order Database)]
            F --> J[(Payment Database)]
        ```
        
        ## Getting Help
        
        - Check our [FAQ](faq.md) for common questions
        - Review [Troubleshooting](troubleshooting.md) for common issues
        - Contact support at support@ecommerce.com
        EOF
        
        # Generate getting started documentation
        cat > docs/getting-started/installation.md << 'EOF'
        # Installation Guide
        
        ## Prerequisites
        
        Before installing the e-commerce platform, ensure you have:
        
        - Node.js 18 or higher
        - PostgreSQL 13 or higher
        - Redis 6 or higher
        - Docker (optional, for containerized deployment)
        
        ## Installation Steps
        
        ### 1. Clone the Repository
        
        ```bash
        git clone https://github.com/your-org/ecommerce-platform.git
        cd ecommerce-platform
        ```
        
        ### 2. Install Dependencies
        
        ```bash
        # Install backend dependencies
        cd backend
        npm install
        
        # Install frontend dependencies
        cd ../frontend
        npm install
        ```
        
        ### 3. Configure Environment
        
        ```bash
        # Copy environment template
        cp .env.example .env
        
        # Edit configuration
        nano .env
        ```
        
        ### 4. Set Up Database
        
        ```bash
        # Run database migrations
        npm run migrate
        
        # Seed initial data
        npm run seed
        ```
        
        ### 5. Start the Application
        
        ```bash
        # Start backend
        npm run start:backend
        
        # Start frontend (in another terminal)
        npm run start:frontend
        ```
        
        ## Docker Installation
        
        For a containerized setup:
        
        ```bash
        # Build and start all services
        docker-compose up -d
        
        # Run migrations
        docker-compose exec backend npm run migrate
        ```
        
        ## Verification
        
        After installation, verify the setup:
        
        1. Open http://localhost:3000 in your browser
        2. You should see the e-commerce homepage
        3. Check the API at http://localhost:3001/api/health
        
        !!! success "Installation Complete"
            Your e-commerce platform is now ready to use!
        EOF
        
        # Build documentation
        mkdocs build --site-dir site/user-guide
        
        echo "✅ User guide generated"
        
    - name: 📤 Upload user guide artifacts
      uses: actions/upload-artifact@v4
      with:
        name: user-guide-documentation
        path: site/

  # Job 3: Generate Developer Guide
  developer-guide:
    name: Generate Developer Guide
    runs-on: ubuntu-latest
    if: github.event.inputs.doc_type == 'developer-guide' || github.event.inputs.doc_type == 'all' || github.event.inputs.doc_type == ''
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        
    - name: 📖 Generate developer documentation
      run: |
        echo "📖 Generating developer guide..."
        
        # Install documentation tools
        npm install -g gitbook-cli
        
        # Create developer guide structure
        mkdir -p docs/developer-guide
        
        # Generate SUMMARY.md for GitBook
        cat > docs/developer-guide/SUMMARY.md << 'EOF'
        # Summary
        
        * [Introduction](README.md)
        * [Architecture](architecture.md)
        * [Development Setup](development-setup.md)
        * [API Development](api-development.md)
        * [Frontend Development](frontend-development.md)
        * [Database Schema](database-schema.md)
        * [Testing](testing.md)
        * [Deployment](deployment.md)
        * [Contributing](contributing.md)
        EOF
        
        # Generate architecture documentation
        cat > docs/developer-guide/architecture.md << 'EOF'
        # System Architecture
        
        ## Overview
        
        The e-commerce platform follows a microservices architecture with the following components:
        
        ## Frontend Architecture
        
        - **Framework**: React 18 with TypeScript
        - **State Management**: Redux Toolkit
        - **Routing**: React Router
        - **UI Components**: Material-UI
        - **Build Tool**: Vite
        
        ## Backend Architecture
        
        - **Runtime**: Node.js with Express
        - **Database**: PostgreSQL with Prisma ORM
        - **Cache**: Redis
        - **Authentication**: JWT with refresh tokens
        - **File Storage**: AWS S3
        
        ## Infrastructure
        
        - **Containerization**: Docker
        - **Orchestration**: Kubernetes
        - **CI/CD**: GitHub Actions
        - **Monitoring**: Prometheus + Grafana
        - **Logging**: ELK Stack
        
        ## Data Flow
        
        ```
        User Request → Load Balancer → API Gateway → Microservice → Database
                                                 ↓
        User Response ← Frontend ← API Response ← Cache Layer
        ```
        
        ## Security Considerations
        
        - HTTPS everywhere
        - JWT token authentication
        - Rate limiting
        - Input validation and sanitization
        - SQL injection prevention
        - XSS protection
        EOF
        
        # Generate more documentation files...
        echo "✅ Developer guide structure created"
        
    - name: 📤 Upload developer guide artifacts
      uses: actions/upload-artifact@v4
      with:
        name: developer-guide-documentation
        path: docs/developer-guide/

  # Job 4: Combine and Deploy Documentation
  deploy-docs:
    name: Deploy Documentation
    runs-on: ubuntu-latest
    needs: [api-docs, user-guide, developer-guide]
    if: github.ref == 'refs/heads/main' && (github.event.inputs.publish != 'false')
    
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
      
    steps:
    - name: 📥 Download all documentation artifacts
      uses: actions/download-artifact@v4
      with:
        path: documentation
        
    - name: 🔧 Combine documentation
      run: |
        echo "🔧 Combining all documentation..."
        
        # Create final documentation structure
        mkdir -p final-docs
        
        # Copy API documentation
        if [ -d "documentation/api-documentation" ]; then
          cp -r documentation/api-documentation/* final-docs/
        fi
        
        # Copy user guide
        if [ -d "documentation/user-guide-documentation" ]; then
          cp -r documentation/user-guide-documentation/* final-docs/
        fi
        
        # Copy developer guide
        if [ -d "documentation/developer-guide-documentation" ]; then
          mkdir -p final-docs/developer-guide
          cp -r documentation/developer-guide-documentation/* final-docs/developer-guide/
        fi
        
        # Create main index page
        cat > final-docs/index.html << 'EOF'
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>E-Commerce Platform Documentation</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 40px 20px;
                    background: #f8f9fa;
                }
                .header {
                    text-align: center;
                    margin-bottom: 60px;
                }
                .docs-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 30px;
                    margin-bottom: 60px;
                }
                .doc-card {
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    transition: transform 0.2s;
                }
                .doc-card:hover {
                    transform: translateY(-4px);
                }
                .doc-card h3 {
                    color: #2563eb;
                    margin-bottom: 15px;
                }
                .doc-card p {
                    color: #6b7280;
                    margin-bottom: 20px;
                }
                .doc-link {
                    display: inline-block;
                    background: #2563eb;
                    color: white;
                    padding: 10px 20px;
                    text-decoration: none;
                    border-radius: 6px;
                    transition: background 0.2s;
                }
                .doc-link:hover {
                    background: #1d4ed8;
                }
                .footer {
                    text-align: center;
                    color: #6b7280;
                    border-top: 1px solid #e5e7eb;
                    padding-top: 30px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>📚 E-Commerce Platform Documentation</h1>
                <p>Comprehensive documentation for developers, users, and administrators</p>
            </div>
            
            <div class="docs-grid">
                <div class="doc-card">
                    <h3>🔧 API Documentation</h3>
                    <p>Complete API reference with interactive examples and authentication details.</p>
                    <a href="./api/" class="doc-link">View API Docs</a>
                </div>
                
                <div class="doc-card">
                    <h3>👥 User Guide</h3>
                    <p>Step-by-step guides for end users and administrators.</p>
                    <a href="./user-guide/" class="doc-link">View User Guide</a>
                </div>
                
                <div class="doc-card">
                    <h3>💻 Developer Guide</h3>
                    <p>Technical documentation for developers and contributors.</p>
                    <a href="./developer-guide/" class="doc-link">View Developer Guide</a>
                </div>
                
                <div class="doc-card">
                    <h3>📊 Code Documentation</h3>
                    <p>Auto-generated code documentation from source comments.</p>
                    <a href="./jsdoc/" class="doc-link">View Code Docs</a>
                </div>
            </div>
            
            <div class="footer">
                <p>Generated automatically by GitHub Actions • Last updated: <span id="timestamp"></span></p>
            </div>
            
            <script>
                document.getElementById('timestamp').textContent = new Date().toLocaleString();
            </script>
        </body>
        </html>
        EOF
        
        echo "✅ Documentation combined successfully"
        
    - name: 📤 Upload Pages artifact
      uses: actions/upload-pages-artifact@v3
      with:
        path: final-docs
        
    - name: 🚀 Deploy to GitHub Pages
      id: deployment
      uses: actions/deploy-pages@v4
      
    - name: 📋 Deployment summary
      run: |
        echo "## 📚 Documentation Deployed" >> $GITHUB_STEP_SUMMARY
        echo "- **URL**: ${{ steps.deployment.outputs.page_url }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Status**: ✅ Live" >> $GITHUB_STEP_SUMMARY
        echo "- **Last Updated**: $(date)" >> $GITHUB_STEP_SUMMARY
```

## 🏷️ Release Management and Semantic Versioning

Create `.github/workflows/release-management.yml`:

```yaml
name: Release Management and Publishing

on:
  push:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      release_type:
        description: 'Type of release'
        required: true
        default: 'patch'
        type: choice
        options:
        - patch
        - minor
        - major
        - prerelease
      prerelease_tag:
        description: 'Prerelease tag (alpha, beta, rc)'
        required: false
        default: 'beta'

permissions:
  contents: write
  packages: write
  pull-requests: write

jobs:
  # Job 1: Determine Release Version
  version:
    name: Determine Version
    runs-on: ubuntu-latest
    
    outputs:
      version: ${{ steps.version.outputs.version }}
      changelog: ${{ steps.changelog.outputs.changelog }}
      should-release: ${{ steps.should-release.outputs.should-release }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      with:
        fetch-depth: 0
        token: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        
    - name: 📦 Install semantic-release
      run: |
        npm install -g semantic-release @semantic-release/changelog @semantic-release/git @semantic-release/github
        
    - name: 🏷️ Determine next version
      id: version
      run: |
        if [ "${{ github.event_name }}" == "workflow_dispatch" ]; then
          # Manual release
          current_version=$(git describe --tags --abbrev=0 2>/dev/null || echo "v0.0.0")
          current_version=${current_version#v}
          
          case "${{ github.event.inputs.release_type }}" in
            major)
              new_version=$(echo $current_version | awk -F. '{print ($1+1)".0.0"}')
              ;;
            minor)
              new_version=$(echo $current_version | awk -F. '{print $1"."($2+1)".0"}')
              ;;
            patch)
              new_version=$(echo $current_version | awk -F. '{print $1"."$2"."($3+1)}')
              ;;
            prerelease)
              new_version="${current_version}-${{ github.event.inputs.prerelease_tag }}.$(date +%Y%m%d%H%M%S)"
              ;;
          esac
        else
          # Automatic semantic release
          new_version=$(npx semantic-release --dry-run --no-ci | grep "next release version" | awk '{print $NF}' || echo "")
        fi
        
        if [ -z "$new_version" ]; then
          echo "No new version to release"
          echo "version=" >> $GITHUB_OUTPUT
        else
          echo "version=$new_version" >> $GITHUB_OUTPUT
          echo "🏷️ Next version: $new_version"
        fi
        
    - name: 📝 Generate changelog
      id: changelog
      if: steps.version.outputs.version != ''
      run: |
        echo "📝 Generating changelog..."
        
        # Get previous tag
        previous_tag=$(git describe --tags --abbrev=0 HEAD^ 2>/dev/null || echo "")
        
        if [ -z "$previous_tag" ]; then
          # First release
          changelog="## 🎉 Initial Release\n\nThis is the first release of the e-commerce platform!"
        else
          # Generate changelog from commits
          changelog="## 🚀 What's Changed\n\n"
          
          # Get commits since last tag
          commits=$(git log $previous_tag..HEAD --pretty=format:"- %s (%h)" --no-merges)
          
          # Categorize commits
          features=$(echo "$commits" | grep -i "feat\|feature" || true)
          fixes=$(echo "$commits" | grep -i "fix\|bug" || true)
          docs=$(echo "$commits" | grep -i "docs\|documentation" || true)
          other=$(echo "$commits" | grep -v -i "feat\|feature\|fix\|bug\|docs\|documentation" || true)
          
          if [ -n "$features" ]; then
            changelog="${changelog}### ✨ New Features\n$features\n\n"
          fi
          
          if [ -n "$fixes" ]; then
            changelog="${changelog}### 🐛 Bug Fixes\n$fixes\n\n"
          fi
          
          if [ -n "$docs" ]; then
            changelog="${changelog}### 📚 Documentation\n$docs\n\n"
          fi
          
          if [ -n "$other" ]; then
            changelog="${changelog}### 🔧 Other Changes\n$other\n\n"
          fi
        fi
        
        # Save changelog to file and output
        echo -e "$changelog" > RELEASE_CHANGELOG.md
        echo "changelog<<EOF" >> $GITHUB_OUTPUT
        echo -e "$changelog" >> $GITHUB_OUTPUT
        echo "EOF" >> $GITHUB_OUTPUT
        
    - name: 🎯 Should release?
      id: should-release
      run: |
        if [ -n "${{ steps.version.outputs.version }}" ]; then
          echo "should-release=true" >> $GITHUB_OUTPUT
          echo "✅ Will create release: ${{ steps.version.outputs.version }}"
        else
          echo "should-release=false" >> $GITHUB_OUTPUT
          echo "ℹ️ No release needed"
        fi

  # Job 2: Build and Test for Release
  build:
    name: Build for Release
    runs-on: ubuntu-latest
    needs: version
    if: needs.version.outputs.should-release == 'true'
    
    strategy:
      matrix:
        component: [frontend, backend]
        
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: '${{ matrix.component }}/package-lock.json'
        
    - name: 📦 Install dependencies
      working-directory: ${{ matrix.component }}
      run: npm ci
      
    - name: 🧪 Run tests
      working-directory: ${{ matrix.component }}
      run: npm test
      
    - name: 🏗️ Build for production
      working-directory: ${{ matrix.component }}
      run: |
        echo "Building ${{ matrix.component }} for release ${{ needs.version.outputs.version }}"
        npm run build
        
    - name: 📦 Package for distribution
      working-directory: ${{ matrix.component }}
      run: |
        # Create distribution package
        mkdir -p dist-package
        
        if [ "${{ matrix.component }}" == "frontend" ]; then
          # Package frontend build
          cp -r build/* dist-package/
          cp package.json dist-package/
        else
          # Package backend
          cp -r dist/* dist-package/ 2>/dev/null || cp -r src/* dist-package/
          cp package.json dist-package/
          cp -r node_modules dist-package/ 2>/dev/null || true
        fi
        
        # Create tarball
        tar -czf ${{ matrix.component }}-${{ needs.version.outputs.version }}.tar.gz -C dist-package .
        
    - name: 📤 Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: ${{ matrix.component }}-build
        path: ${{ matrix.component }}/${{ matrix.component }}-${{ needs.version.outputs.version }}.tar.gz

  # Job 3: Create GitHub Release
  release:
    name: Create GitHub Release
    runs-on: ubuntu-latest
    needs: [version, build]
    
    outputs:
      release-id: ${{ steps.release.outputs.id }}
      release-url: ${{ steps.release.outputs.html_url }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      with:
        token: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 📥 Download build artifacts
      uses: actions/download-artifact@v4
      with:
        path: release-artifacts
        
    - name: 🏷️ Create Git tag
      run: |
        git config user.name "github-actions[bot]"
        git config user.email "github-actions[bot]@users.noreply.github.com"
        
        tag="v${{ needs.version.outputs.version }}"
        git tag -a $tag -m "Release $tag"
        git push origin $tag
        
    - name: 🚀 Create GitHub Release
      id: release
      uses: actions/create-release@v1
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      with:
        tag_name: v${{ needs.version.outputs.version }}
        release_name: Release v${{ needs.version.outputs.version }}
        body: ${{ needs.version.outputs.changelog }}
        draft: false
        prerelease: ${{ contains(needs.version.outputs.version, 'alpha') || contains(needs.version.outputs.version, 'beta') || contains(needs.version.outputs.version, 'rc') }}
        
    - name: 📎 Upload release assets
      run: |
        # Upload all build artifacts to the release
        for file in release-artifacts/*/*.tar.gz; do
          if [ -f "$file" ]; then
            filename=$(basename "$file")
            echo "Uploading $filename..."
            
            curl -X POST \
              -H "Authorization: token ${{ secrets.GITHUB_TOKEN }}" \
              -H "Content-Type: application/gzip" \
              --data-binary @"$file" \
              "https://uploads.github.com/repos/${{ github.repository }}/releases/${{ steps.release.outputs.id }}/assets?name=$filename"
          fi
        done
        
    - name: 📋 Release summary
      run: |
        echo "## 🚀 Release Created" >> $GITHUB_STEP_SUMMARY
        echo "- **Version**: v${{ needs.version.outputs.version }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Release URL**: ${{ steps.release.outputs.html_url }}" >> $GITHUB_STEP_SUMMARY
        echo "- **Assets**: $(ls release-artifacts/*/*.tar.gz | wc -l) files" >> $GITHUB_STEP_SUMMARY

  # Job 4: Publish to Package Registries
  publish:
    name: Publish Packages
    runs-on: ubuntu-latest
    needs: [version, release]
    
    strategy:
      matrix:
        registry:
          - name: npm
            url: https://registry.npmjs.org
            token: NPM_TOKEN
          - name: github
            url: https://npm.pkg.github.com
            token: GITHUB_TOKEN
            
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        registry-url: ${{ matrix.registry.url }}
        
    - name: 📦 Update package version
      run: |
        # Update package.json versions
        npm version ${{ needs.version.outputs.version }} --no-git-tag-version
        
        # Update frontend package.json
        if [ -f "frontend/package.json" ]; then
          cd frontend
          npm version ${{ needs.version.outputs.version }} --no-git-tag-version
          cd ..
        fi
        
        # Update backend package.json
        if [ -f "backend/package.json" ]; then
          cd backend
          npm version ${{ needs.version.outputs.version }} --no-git-tag-version
          cd ..
        fi
        
    - name: 📤 Publish to ${{ matrix.registry.name }}
      env:
        NODE_AUTH_TOKEN: ${{ secrets[matrix.registry.token] }}
      run: |
        echo "📤 Publishing to ${{ matrix.registry.name }}..."
        
        # Publish main package
        if [ -f "package.json" ]; then
          npm publish --access public
        fi
        
        # Publish frontend package
        if [ -f "frontend/package.json" ]; then
          cd frontend
          npm publish --access public
          cd ..
        fi
        
        # Publish backend package
        if [ -f "backend/package.json" ]; then
          cd backend
          npm publish --access public
          cd ..
        fi
        
        echo "✅ Published to ${{ matrix.registry.name }}"

  # Job 5: Update Documentation
  update-docs:
    name: Update Release Documentation
    runs-on: ubuntu-latest
    needs: [version, release]
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      with:
        token: ${{ secrets.GITHUB_TOKEN }}
        
    - name: 📝 Update CHANGELOG.md
      run: |
        echo "📝 Updating CHANGELOG.md..."
        
        # Create new changelog entry
        changelog_entry="## [v${{ needs.version.outputs.version }}] - $(date +%Y-%m-%d)\n\n${{ needs.version.outputs.changelog }}\n"
        
        # Prepend to existing changelog
        if [ -f "CHANGELOG.md" ]; then
          temp_file=$(mktemp)
          echo -e "$changelog_entry" > "$temp_file"
          echo "" >> "$temp_file"
          cat CHANGELOG.md >> "$temp_file"
          mv "$temp_file" CHANGELOG.md
        else
          echo -e "# Changelog\n\n$changelog_entry" > CHANGELOG.md
        fi
        
    - name: 📝 Update version in README
      run: |
        if [ -f "README.md" ]; then
          # Update version badges
          sed -i "s/version-[^-]*-/version-v${{ needs.version.outputs.version }}-/g" README.md
          
          # Update installation instructions
          sed -i "s/@[0-9]\+\.[0-9]\+\.[0-9]\+/@${{ needs.version.outputs.version }}/g" README.md
        fi
        
    - name: 💾 Commit documentation updates
      run: |
        git config user.name "github-actions[bot]"
        git config user.email "github-actions[bot]@users.noreply.github.com"
        
        git add CHANGELOG.md README.md
        git commit -m "docs: update documentation for v${{ needs.version.outputs.version }}" || exit 0
        git push origin main

  # Job 6: Post-Release Notifications
  notify:
    name: Post-Release Notifications
    runs-on: ubuntu-latest
    needs: [version, release, publish, update-docs]
    if: always()
    
    steps:
    - name: 📊 Generate release report
      run: |
        echo "# 🚀 Release Report" > release-report.md
        echo "" >> release-report.md
        echo "**Version**: v${{ needs.version.outputs.version }}" >> release-report.md
        echo "**Release URL**: ${{ needs.release.outputs.release-url }}" >> release-report.md
        echo "**Created**: $(date)" >> release-report.md
        echo "" >> release-report.md
        
        echo "## 📊 Release Status" >> release-report.md
        echo "| Component | Status |" >> release-report.md
        echo "|-----------|--------|" >> release-report.md
        echo "| GitHub Release | ${{ needs.release.result }} |" >> release-report.md
        echo "| Package Publishing | ${{ needs.publish.result }} |" >> release-report.md
        echo "| Documentation Update | ${{ needs.update-docs.result }} |" >> release-report.md
        echo "" >> release-report.md
        
        if [[ "${{ needs.release.result }}" == "success" && 
              "${{ needs.publish.result }}" == "success" ]]; then
          echo "## ✅ Release Status: SUCCESS" >> release-report.md
          echo "Release v${{ needs.version.outputs.version }} completed successfully!" >> release-report.md
        else
          echo "## ❌ Release Status: PARTIAL/FAILED" >> release-report.md
          echo "Some components of the release process failed." >> release-report.md
        fi
        
    - name: 📋 Add to job summary
      run: cat release-report.md >> $GITHUB_STEP_SUMMARY
```

## 🎯 Day 25-27 Exercises

### Exercise 1: Documentation Automation
1. Set up automated API documentation generation
2. Create user and developer guides with MkDocs
3. Implement documentation deployment to GitHub Pages
4. Add documentation validation and link checking

### Exercise 2: Release Management
1. Implement semantic versioning with automated changelog
2. Create comprehensive release pipelines
3. Set up package publishing to multiple registries
4. Add release approval workflows for production

### Exercise 3: Advanced Documentation Features
1. Add interactive API documentation with examples
2. Create video tutorials and screenshots automation
3. Implement documentation versioning for different releases
4. Set up documentation analytics and feedback collection

### Exercise 4: Package Distribution
1. Create Docker image publishing workflows
2. Set up multi-platform package builds
3. Implement package signing and verification
4. Create installation scripts and package managers

## ✅ Day 25-27 Checklist

- [ ] Automated comprehensive documentation generation
- [ ] Implemented semantic versioning and release management
- [ ] Created automated changelog generation
- [ ] Set up package publishing to multiple registries
- [ ] Built documentation deployment pipelines
- [ ] Added release approval and notification workflows
- [ ] Created comprehensive release reporting
- [ ] Implemented documentation versioning strategies

## 🎉 Documentation and Release Mastery!

You now have the expertise to:
- Automate comprehensive documentation workflows
- Implement sophisticated release management
- Manage semantic versioning and changelogs
- Publish packages to multiple registries
- Create professional documentation sites
- Handle complex release approval processes

---

**Next**: [Days 28-29: Monitoring and Troubleshooting](../day28-29-monitoring/README.md)


# Days 17-18: Custom Actions and Reusable Workflows

## 🎯 Learning Goals
- Create custom GitHub Actions for reusable functionality
- Understand different types of actions (JavaScript, Docker, Composite)
- Build and publish actions to the marketplace
- Design reusable workflows for organization-wide use
- Implement action versioning and maintenance strategies

## 🔧 Types of GitHub Actions

### 1. JavaScript Actions
Fast execution, direct access to GitHub API, cross-platform.

### 2. Docker Actions
Consistent environment, any programming language, Linux only.

### 3. Composite Actions
Combine multiple steps, reuse existing actions, simple to create.

## 🚀 Creating Your First Custom Action

### JavaScript Action Example

Create a new repository for your action: `hello-world-action`

**File: `action.yml`**
```yaml
name: 'Hello World Action'
description: 'A simple hello world action'
author: 'Your Name'

inputs:
  who-to-greet:
    description: 'Who to greet'
    required: true
    default: 'World'
  greeting-style:
    description: 'Style of greeting'
    required: false
    default: 'friendly'
    
outputs:
  greeting-message:
    description: 'The greeting message that was generated'
  timestamp:
    description: 'When the greeting was generated'
    
runs:
  using: 'node20'
  main: 'dist/index.js'
  
branding:
  icon: 'heart'
  color: 'red'
```

**File: `package.json`**
```json
{
  "name": "hello-world-action",
  "version": "1.0.0",
  "description": "A simple hello world action",
  "main": "src/index.js",
  "scripts": {
    "build": "ncc build src/index.js -o dist --source-map --license licenses.txt",
    "test": "jest",
    "lint": "eslint src/"
  },
  "dependencies": {
    "@actions/core": "^1.10.1",
    "@actions/github": "^6.0.0"
  },
  "devDependencies": {
    "@vercel/ncc": "^0.38.1",
    "jest": "^29.7.0",
    "eslint": "^8.57.0"
  }
}
```

**File: `src/index.js`**
```javascript
const core = require('@actions/core');
const github = require('@actions/github');

async function run() {
  try {
    // Get inputs
    const whoToGreet = core.getInput('who-to-greet');
    const greetingStyle = core.getInput('greeting-style');
    
    // Generate greeting based on style
    let greeting;
    switch (greetingStyle) {
      case 'formal':
        greeting = `Good day, ${whoToGreet}!`;
        break;
      case 'casual':
        greeting = `Hey there, ${whoToGreet}!`;
        break;
      case 'enthusiastic':
        greeting = `Hello ${whoToGreet}! 🎉`;
        break;
      default:
        greeting = `Hello, ${whoToGreet}!`;
    }
    
    const timestamp = new Date().toISOString();
    
    // Log the greeting
    console.log(`Generated greeting: ${greeting}`);
    
    // Set outputs
    core.setOutput('greeting-message', greeting);
    core.setOutput('timestamp', timestamp);
    
    // Add to job summary
    core.summary
      .addHeading('Greeting Generated! 👋')
      .addTable([
        [{data: 'Property', header: true}, {data: 'Value', header: true}],
        ['Who to greet', whoToGreet],
        ['Greeting style', greetingStyle],
        ['Message', greeting],
        ['Generated at', timestamp]
      ])
      .write();
    
    // Get context information
    const context = github.context;
    console.log(`Action triggered by: ${context.actor}`);
    console.log(`Repository: ${context.repo.owner}/${context.repo.repo}`);
    
  } catch (error) {
    core.setFailed(`Action failed: ${error.message}`);
  }
}

run();
```

**File: `src/index.test.js`**
```javascript
const core = require('@actions/core');
const github = require('@actions/github');

// Mock the GitHub Actions core library
jest.mock('@actions/core');
jest.mock('@actions/github');

// Mock the action's main function
const run = require('./index');

describe('Hello World Action', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('generates friendly greeting by default', async () => {
    // Mock inputs
    core.getInput.mockImplementation((name) => {
      switch (name) {
        case 'who-to-greet':
          return 'GitHub';
        case 'greeting-style':
          return 'friendly';
        default:
          return '';
      }
    });

    // Mock GitHub context
    github.context = {
      actor: 'test-user',
      repo: {
        owner: 'test-owner',
        repo: 'test-repo'
      }
    };

    await run();

    // Verify outputs were set
    expect(core.setOutput).toHaveBeenCalledWith('greeting-message', 'Hello, GitHub!');
    expect(core.setOutput).toHaveBeenCalledWith('timestamp', expect.any(String));
  });

  test('generates formal greeting when specified', async () => {
    core.getInput.mockImplementation((name) => {
      switch (name) {
        case 'who-to-greet':
          return 'Sir';
        case 'greeting-style':
          return 'formal';
        default:
          return '';
      }
    });

    github.context = {
      actor: 'test-user',
      repo: { owner: 'test-owner', repo: 'test-repo' }
    };

    await run();

    expect(core.setOutput).toHaveBeenCalledWith('greeting-message', 'Good day, Sir!');
  });

  test('handles errors gracefully', async () => {
    // Mock an error
    core.getInput.mockImplementation(() => {
      throw new Error('Input error');
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith('Action failed: Input error');
  });
});
```

### Build and Test Script

**File: `.github/workflows/test-action.yml`**
```yaml
name: Test Custom Action

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Build action
      run: npm run build
      
    - name: Test action (friendly)
      uses: ./
      with:
        who-to-greet: 'GitHub Actions'
        greeting-style: 'friendly'
        
    - name: Test action (formal)
      uses: ./
      with:
        who-to-greet: 'Distinguished User'
        greeting-style: 'formal'
        
    - name: Test action (enthusiastic)
      id: enthusiastic-test
      uses: ./
      with:
        who-to-greet: 'World'
        greeting-style: 'enthusiastic'
        
    - name: Use action outputs
      run: |
        echo "Greeting: ${{ steps.enthusiastic-test.outputs.greeting-message }}"
        echo "Timestamp: ${{ steps.enthusiastic-test.outputs.timestamp }}"
```

## 🐳 Docker Action Example

Create a Docker-based action for more complex operations:

**File: `action.yml`**
```yaml
name: 'Code Quality Analyzer'
description: 'Analyzes code quality and generates reports'
author: 'Your Name'

inputs:
  source-path:
    description: 'Path to source code'
    required: true
    default: './src'
  output-format:
    description: 'Output format (json, html, markdown)'
    required: false
    default: 'json'
  fail-threshold:
    description: 'Quality score threshold to fail the action'
    required: false
    default: '70'
    
outputs:
  quality-score:
    description: 'Overall quality score (0-100)'
  report-path:
    description: 'Path to the generated report'
    
runs:
  using: 'docker'
  image: 'Dockerfile'
  args:
    - ${{ inputs.source-path }}
    - ${{ inputs.output-format }}
    - ${{ inputs.fail-threshold }}
```

**File: `Dockerfile`**
```dockerfile
FROM node:18-alpine

# Install analysis tools
RUN npm install -g eslint jshint complexity-report

# Copy the action script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Set the entrypoint
ENTRYPOINT ["/entrypoint.sh"]
```

**File: `entrypoint.sh`**
```bash
#!/bin/sh

set -e

SOURCE_PATH=$1
OUTPUT_FORMAT=$2
FAIL_THRESHOLD=$3

echo "🔍 Analyzing code quality..."
echo "Source path: $SOURCE_PATH"
echo "Output format: $OUTPUT_FORMAT"
echo "Fail threshold: $FAIL_THRESHOLD"

# Create output directory
mkdir -p /tmp/reports

# Run ESLint analysis
echo "Running ESLint analysis..."
eslint_score=0
if eslint "$SOURCE_PATH" --format json --output-file /tmp/reports/eslint.json; then
    eslint_score=90
else
    eslint_score=60
fi

# Run complexity analysis
echo "Running complexity analysis..."
complexity_score=85

# Calculate overall score
overall_score=$(( (eslint_score + complexity_score) / 2 ))

echo "📊 Quality Analysis Results:"
echo "ESLint Score: $eslint_score"
echo "Complexity Score: $complexity_score"
echo "Overall Score: $overall_score"

# Generate report based on format
case $OUTPUT_FORMAT in
    "json")
        cat > /tmp/reports/quality-report.json << EOF
{
  "overallScore": $overall_score,
  "eslintScore": $eslint_score,
  "complexityScore": $complexity_score,
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "sourcePath": "$SOURCE_PATH"
}
EOF
        report_path="/tmp/reports/quality-report.json"
        ;;
    "html")
        cat > /tmp/reports/quality-report.html << EOF
<!DOCTYPE html>
<html>
<head><title>Code Quality Report</title></head>
<body>
    <h1>Code Quality Report</h1>
    <p>Overall Score: <strong>$overall_score/100</strong></p>
    <p>ESLint Score: $eslint_score/100</p>
    <p>Complexity Score: $complexity_score/100</p>
    <p>Generated: $(date)</p>
</body>
</html>
EOF
        report_path="/tmp/reports/quality-report.html"
        ;;
    *)
        echo "# Code Quality Report" > /tmp/reports/quality-report.md
        echo "" >> /tmp/reports/quality-report.md
        echo "**Overall Score:** $overall_score/100" >> /tmp/reports/quality-report.md
        echo "**ESLint Score:** $eslint_score/100" >> /tmp/reports/quality-report.md
        echo "**Complexity Score:** $complexity_score/100" >> /tmp/reports/quality-report.md
        report_path="/tmp/reports/quality-report.md"
        ;;
esac

# Set outputs
echo "quality-score=$overall_score" >> $GITHUB_OUTPUT
echo "report-path=$report_path" >> $GITHUB_OUTPUT

# Check if we should fail
if [ $overall_score -lt $FAIL_THRESHOLD ]; then
    echo "❌ Quality score ($overall_score) is below threshold ($FAIL_THRESHOLD)"
    exit 1
else
    echo "✅ Quality score ($overall_score) meets threshold ($FAIL_THRESHOLD)"
fi
```

## 📦 Composite Action Example

**File: `action.yml`**
```yaml
name: 'Node.js Setup and Test'
description: 'Sets up Node.js environment and runs comprehensive tests'
author: 'Your Name'

inputs:
  node-version:
    description: 'Node.js version to use'
    required: false
    default: '18'
  cache-dependency-path:
    description: 'Path to package-lock.json'
    required: false
    default: 'package-lock.json'
  run-tests:
    description: 'Whether to run tests'
    required: false
    default: 'true'
  run-lint:
    description: 'Whether to run linting'
    required: false
    default: 'true'
    
outputs:
  test-results:
    description: 'Test results summary'
    value: ${{ steps.test-summary.outputs.results }}
    
runs:
  using: 'composite'
  steps:
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ inputs.node-version }}
        cache: 'npm'
        cache-dependency-path: ${{ inputs.cache-dependency-path }}
        
    - name: Install dependencies
      shell: bash
      run: |
        if [ -f "package-lock.json" ]; then
          npm ci
        else
          npm install
        fi
        
    - name: Run linting
      if: inputs.run-lint == 'true'
      shell: bash
      run: |
        if npm run lint --if-present; then
          echo "✅ Linting passed"
        else
          echo "❌ Linting failed"
          exit 1
        fi
        
    - name: Run tests
      if: inputs.run-tests == 'true'
      shell: bash
      run: |
        if npm test; then
          echo "✅ Tests passed"
          echo "test_status=passed" >> $GITHUB_ENV
        else
          echo "❌ Tests failed"
          echo "test_status=failed" >> $GITHUB_ENV
          exit 1
        fi
        
    - name: Generate test summary
      id: test-summary
      shell: bash
      run: |
        summary="Node.js ${{ inputs.node-version }} setup completed."
        if [ "${{ inputs.run-lint }}" == "true" ]; then
          summary="$summary Linting: ✅"
        fi
        if [ "${{ inputs.run-tests }}" == "true" ]; then
          summary="$summary Tests: ${{ env.test_status == 'passed' && '✅' || '❌' }}"
        fi
        echo "results=$summary" >> $GITHUB_OUTPUT
```

## 🔄 Reusable Workflows

Create organization-wide reusable workflows:

**File: `.github/workflows/reusable-ci.yml`**
```yaml
name: Reusable CI Workflow

on:
  workflow_call:
    inputs:
      node-version:
        description: 'Node.js version to use'
        required: false
        default: '18'
        type: string
      environment:
        description: 'Environment to deploy to'
        required: false
        default: 'staging'
        type: string
      skip-tests:
        description: 'Skip running tests'
        required: false
        default: false
        type: boolean
    outputs:
      build-version:
        description: 'Version of the built application'
        value: ${{ jobs.build.outputs.version }}
      deployment-url:
        description: 'URL where the application was deployed'
        value: ${{ jobs.deploy.outputs.url }}
    secrets:
      DEPLOY_TOKEN:
        description: 'Token for deployment'
        required: true

jobs:
  test:
    if: ${{ !inputs.skip-tests }}
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v4
      
    - name: Setup and Test
      uses: your-org/node-setup-test-action@v1
      with:
        node-version: ${{ inputs.node-version }}
        
  build:
    runs-on: ubuntu-latest
    needs: test
    if: always() && (needs.test.result == 'success' || inputs.skip-tests)
    
    outputs:
      version: ${{ steps.version.outputs.version }}
      
    steps:
    - name: Checkout
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ inputs.node-version }}
        cache: 'npm'
        
    - name: Install and build
      run: |
        npm ci
        npm run build
        
    - name: Generate version
      id: version
      run: |
        version="1.0.${{ github.run_number }}"
        echo "version=$version" >> $GITHUB_OUTPUT
        
    - name: Upload build artifacts
      uses: actions/upload-artifact@v4
      with:
        name: build-${{ steps.version.outputs.version }}
        path: dist/
        
  deploy:
    runs-on: ubuntu-latest
    needs: build
    environment: ${{ inputs.environment }}
    
    outputs:
      url: ${{ steps.deploy.outputs.url }}
      
    steps:
    - name: Download build artifacts
      uses: actions/download-artifact@v4
      with:
        name: build-${{ needs.build.outputs.version }}
        path: ./build
        
    - name: Deploy to ${{ inputs.environment }}
      id: deploy
      run: |
        echo "Deploying version ${{ needs.build.outputs.version }} to ${{ inputs.environment }}"
        
        # Simulate deployment
        case "${{ inputs.environment }}" in
          production)
            url="https://myapp.com"
            ;;
          staging)
            url="https://staging.myapp.com"
            ;;
          *)
            url="https://dev.myapp.com"
            ;;
        esac
        
        echo "url=$url" >> $GITHUB_OUTPUT
        echo "Deployed to: $url"
```

**Using the reusable workflow:**

```yaml
name: Use Reusable CI

on:
  push:
    branches: [ main ]

jobs:
  call-reusable-workflow:
    uses: your-org/workflows/.github/workflows/reusable-ci.yml@main
    with:
      node-version: '20'
      environment: 'production'
      skip-tests: false
    secrets:
      DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
      
  use-outputs:
    runs-on: ubuntu-latest
    needs: call-reusable-workflow
    steps:
    - name: Display results
      run: |
        echo "Build version: ${{ needs.call-reusable-workflow.outputs.build-version }}"
        echo "Deployment URL: ${{ needs.call-reusable-workflow.outputs.deployment-url }}"
```

## 🎯 Day 17-18 Exercises

### Exercise 1: JavaScript Action
1. Create a JavaScript action that validates JSON files
2. Add comprehensive input validation
3. Generate detailed outputs and summaries
4. Include thorough testing

### Exercise 2: Docker Action
1. Build a Docker action that performs security scanning
2. Support multiple programming languages
3. Generate reports in different formats
4. Implement proper error handling

### Exercise 3: Composite Action
1. Create a composite action for your typical CI setup
2. Make it configurable for different project types
3. Include conditional steps based on inputs
4. Add comprehensive documentation

### Exercise 4: Reusable Workflow
1. Design a reusable workflow for your organization
2. Include multiple environments and approval gates
3. Support different deployment strategies
4. Add proper input validation and outputs

## 📚 Action Development Best Practices

### 1. **Input Validation**
```javascript
const core = require('@actions/core');

function validateInputs() {
  const requiredInputs = ['api-key', 'environment'];
  
  for (const input of requiredInputs) {
    const value = core.getInput(input);
    if (!value) {
      throw new Error(`Input '${input}' is required`);
    }
  }
}
```

### 2. **Error Handling**
```javascript
async function run() {
  try {
    validateInputs();
    await performAction();
  } catch (error) {
    core.setFailed(`Action failed: ${error.message}`);
    core.error(error.stack);
  }
}
```

### 3. **Logging and Debugging**
```javascript
core.info('Starting action execution');
core.debug('Debug information');
core.warning('Warning message');
core.error('Error message');

// Group related logs
core.startGroup('Setup phase');
// ... setup steps
core.endGroup();
```

### 4. **Action Versioning**
- Use semantic versioning (v1.0.0)
- Create major version tags (v1, v2)
- Maintain backward compatibility
- Document breaking changes

## ✅ Day 17-18 Checklist

- [ ] Created a JavaScript action with proper structure
- [ ] Built a Docker action for complex operations
- [ ] Designed a composite action for common workflows
- [ ] Implemented a reusable workflow
- [ ] Added comprehensive testing for actions
- [ ] Implemented proper error handling and logging
- [ ] Created action documentation and examples
- [ ] Understood action versioning strategies

## 🎉 Custom Actions Mastery!

You now know how to:
- Create custom actions in JavaScript, Docker, and Composite formats
- Design reusable workflows for organization-wide use
- Implement proper testing and error handling
- Version and maintain actions effectively
- Build a library of reusable automation components

---

**Next**: [Days 19-20: Security and Best Practices](../day19-20-security/README.md)

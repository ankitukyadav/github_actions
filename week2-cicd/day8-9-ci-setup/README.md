# Days 8-9: CI Setup for Different Languages

## 🎯 Learning Goals
- Set up CI pipelines for popular programming languages
- Understand language-specific build tools and dependencies
- Learn about caching strategies for faster builds
- Implement linting and code quality checks

## 🏗️ Continuous Integration Fundamentals

Continuous Integration (CI) is the practice of automatically building, testing, and validating code changes. Key benefits:

- **Early bug detection** - Catch issues before they reach production
- **Consistent builds** - Same environment every time
- **Automated testing** - Run tests on every change
- **Code quality** - Enforce standards and best practices

## 📦 Language-Specific CI Setups

### 1. Node.js / JavaScript CI

Create `.github/workflows/nodejs-ci.yml`:

```yaml
name: Node.js CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [16, 18, 20]
        
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Node.js ${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: ${{ matrix.node-version }}
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run linting
      run: npm run lint
      
    - name: Run tests
      run: npm test
      
    - name: Run build
      run: npm run build
      
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      if: matrix.node-version == '18'
      with:
        file: ./coverage/lcov.info
```

**Sample Node.js project files:**

`package.json`:
```json
{
  "name": "nodejs-ci-demo",
  "version": "1.0.0",
  "scripts": {
    "start": "node src/index.js",
    "test": "jest --coverage",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "build": "webpack --mode production"
  },
  "devDependencies": {
    "jest": "^29.0.0",
    "eslint": "^8.0.0",
    "webpack": "^5.0.0",
    "webpack-cli": "^4.0.0"
  }
}
```

`src/index.js`:
```javascript
function add(a, b) {
    return a + b;
}

function multiply(a, b) {
    return a * b;
}

module.exports = { add, multiply };
```

`src/index.test.js`:
```javascript
const { add, multiply } = require('./index');

describe('Math functions', () => {
    test('adds 1 + 2 to equal 3', () => {
        expect(add(1, 2)).toBe(3);
    });
    
    test('multiplies 3 * 4 to equal 12', () => {
        expect(multiply(3, 4)).toBe(12);
    });
});
```

### 2. Python CI

Create `.github/workflows/python-ci.yml`:

```yaml
name: Python CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        python-version: ['3.8', '3.9', '3.10', '3.11']
        
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Python ${{ matrix.python-version }}
      uses: actions/setup-python@v4
      with:
        python-version: ${{ matrix.python-version }}
        cache: 'pip'
        
    - name: Install dependencies
      run: |
        python -m pip install --upgrade pip
        pip install -r requirements.txt
        pip install -r requirements-dev.txt
        
    - name: Run linting with flake8
      run: |
        flake8 src/ --count --select=E9,F63,F7,F82 --show-source --statistics
        flake8 src/ --count --exit-zero --max-complexity=10 --max-line-length=127 --statistics
        
    - name: Run type checking with mypy
      run: mypy src/
      
    - name: Run tests with pytest
      run: |
        pytest tests/ --cov=src --cov-report=xml --cov-report=html
        
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      if: matrix.python-version == '3.9'
      with:
        file: ./coverage.xml
```

**Sample Python project files:**

`requirements.txt`:
```
requests>=2.28.0
click>=8.0.0
```

`requirements-dev.txt`:
```
pytest>=7.0.0
pytest-cov>=4.0.0
flake8>=5.0.0
mypy>=0.991
black>=22.0.0
```

`src/calculator.py`:
```python
"""Simple calculator module."""

def add(a: float, b: float) -> float:
    """Add two numbers."""
    return a + b

def subtract(a: float, b: float) -> float:
    """Subtract two numbers."""
    return a - b

def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    return a * b

def divide(a: float, b: float) -> float:
    """Divide two numbers."""
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b
```

`tests/test_calculator.py`:
```python
"""Tests for calculator module."""
import pytest
from src.calculator import add, subtract, multiply, divide

def test_add():
    assert add(2, 3) == 5
    assert add(-1, 1) == 0

def test_subtract():
    assert subtract(5, 3) == 2
    assert subtract(0, 5) == -5

def test_multiply():
    assert multiply(3, 4) == 12
    assert multiply(-2, 3) == -6

def test_divide():
    assert divide(10, 2) == 5
    assert divide(7, 2) == 3.5
    
    with pytest.raises(ValueError):
        divide(10, 0)
```

### 3. Java CI with Maven

Create `.github/workflows/java-ci.yml`:

```yaml
name: Java CI with Maven

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        java-version: ['11', '17', '21']
        
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Java ${{ matrix.java-version }}
      uses: actions/setup-java@v4
      with:
        java-version: ${{ matrix.java-version }}
        distribution: 'temurin'
        cache: maven
        
    - name: Run tests
      run: mvn clean test
      
    - name: Run checkstyle
      run: mvn checkstyle:check
      
    - name: Generate test report
      run: mvn surefire-report:report
      
    - name: Build JAR
      run: mvn clean package -DskipTests
      
    - name: Upload test results
      uses: actions/upload-artifact@v4
      if: always()
      with:
        name: test-results-java-${{ matrix.java-version }}
        path: target/surefire-reports/
```

**Sample Java project files:**

`pom.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <groupId>com.example</groupId>
    <artifactId>java-ci-demo</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>
    
    <properties>
        <maven.compiler.source>11</maven.compiler.source>
        <maven.compiler.target>11</maven.compiler.target>
        <junit.version>5.9.0</junit.version>
    </properties>
    
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>${junit.version}</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.0.0-M7</version>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-checkstyle-plugin</artifactId>
                <version>3.1.2</version>
                <configuration>
                    <configLocation>checkstyle.xml</configLocation>
                    <encoding>UTF-8</encoding>
                    <consoleOutput>true</consoleOutput>
                    <failsOnError>true</failsOnError>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

### 4. Go CI

Create `.github/workflows/go-ci.yml`:

```yaml
name: Go CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        go-version: ['1.19', '1.20', '1.21']
        
    steps:
    - name: Checkout code
      uses: actions/checkout@v4
      
    - name: Setup Go ${{ matrix.go-version }}
      uses: actions/setup-go@v4
      with:
        go-version: ${{ matrix.go-version }}
        cache: true
        
    - name: Download dependencies
      run: go mod download
      
    - name: Run vet
      run: go vet ./...
      
    - name: Run formatting check
      run: |
        if [ "$(gofmt -s -l . | wc -l)" -gt 0 ]; then
          echo "Code is not formatted properly:"
          gofmt -s -l .
          exit 1
        fi
        
    - name: Run tests
      run: go test -v -race -coverprofile=coverage.out ./...
      
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      if: matrix.go-version == '1.20'
      with:
        file: ./coverage.out
        
    - name: Build
      run: go build -v ./...
```

## 🚀 Caching Strategies

Caching can significantly speed up your CI builds:

### Node.js Caching
```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '18'
    cache: 'npm'  # Automatically cache npm dependencies
```

### Custom Caching
```yaml
- name: Cache dependencies
  uses: actions/cache@v3
  with:
    path: |
      ~/.npm
      node_modules
    key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-node-
```

### Python Pip Caching
```yaml
- name: Setup Python
  uses: actions/setup-python@v4
  with:
    python-version: '3.9'
    cache: 'pip'  # Automatically cache pip dependencies
```

## 🔍 Code Quality and Linting

### ESLint Configuration (`.eslintrc.js`)
```javascript
module.exports = {
    env: {
        browser: true,
        es2021: true,
        node: true,
        jest: true,
    },
    extends: [
        'eslint:recommended',
    ],
    parserOptions: {
        ecmaVersion: 12,
        sourceType: 'module',
    },
    rules: {
        'indent': ['error', 2],
        'linebreak-style': ['error', 'unix'],
        'quotes': ['error', 'single'],
        'semi': ['error', 'always'],
    },
};
```

### Python Flake8 Configuration (`.flake8`)
```ini
[flake8]
max-line-length = 88
extend-ignore = E203, W503
exclude = .git,__pycache__,docs/source/conf.py,old,build,dist
```

## 🎯 Day 8-9 Exercises

### Exercise 1: Node.js CI Pipeline
1. Create a simple Node.js project with tests
2. Set up ESLint and Jest
3. Create a CI workflow that runs on multiple Node.js versions
4. Add code coverage reporting

### Exercise 2: Python CI Pipeline
1. Create a Python project with pytest
2. Add type hints and mypy checking
3. Set up flake8 for linting
4. Create a CI workflow with multiple Python versions

### Exercise 3: Multi-Language Repository
1. Create a repository with both Node.js and Python code
2. Set up separate CI workflows for each language
3. Use path-based triggers to run only relevant tests
4. Implement caching for both languages

### Exercise 4: Code Quality Gates
1. Set up strict linting rules
2. Add code coverage thresholds
3. Make the CI fail if quality gates aren't met
4. Add status checks to protect main branch

## 📊 Monitoring Build Performance

### Build Time Optimization
```yaml
- name: Measure build time
  run: |
    start_time=$(date +%s)
    npm run build
    end_time=$(date +%s)
    echo "Build took $((end_time - start_time)) seconds"
```

### Parallel Job Execution
```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
    - name: Run linting
      run: npm run lint
      
  test:
    runs-on: ubuntu-latest
    steps:
    - name: Run tests
      run: npm test
      
  build:
    runs-on: ubuntu-latest
    needs: [lint, test]  # Only run after lint and test pass
    steps:
    - name: Build application
      run: npm run build
```

## ✅ Day 8-9 Checklist

- [ ] Set up CI for Node.js projects
- [ ] Set up CI for Python projects
- [ ] Implemented caching strategies
- [ ] Added code quality checks and linting
- [ ] Created multi-version testing matrices
- [ ] Optimized build performance
- [ ] Added code coverage reporting
- [ ] Experimented with different languages

## 🎉 Great Progress!

You now have solid CI foundations for multiple programming languages. You understand:
- Language-specific build tools and dependencies
- Caching strategies for faster builds
- Code quality enforcement
- Multi-version testing
- Performance optimization techniques

---

**Next**: [Days 10-11: Testing Automation](../day10-11-testing/README.md)


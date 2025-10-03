# Days 28-29: Monitoring and Troubleshooting

## 🎯 Learning Goals
- Implement comprehensive monitoring for GitHub Actions workflows
- Set up alerting and notification systems
- Master troubleshooting techniques for failed workflows
- Create observability dashboards and metrics
- Build automated incident response and recovery systems

## 📊 Workflow Monitoring Strategy

Effective monitoring ensures your CI/CD pipelines are reliable, performant, and provide early warning of issues.

## 🔍 Comprehensive Monitoring Pipeline

Create `.github/workflows/monitoring-setup.yml`:

```yaml
name: Workflow Monitoring and Observability

on:
  workflow_run:
    workflows: ["*"]
    types: [completed, requested]
  schedule:
    # Run monitoring checks every 15 minutes
    - cron: '*/15 * * * *'
  workflow_dispatch:
    inputs:
      monitoring_type:
        description: 'Type of monitoring to run'
        required: true
        default: 'all'
        type: choice
        options:
        - health-check
        - performance-analysis
        - failure-analysis
        - all

permissions:
  actions: read
  contents: read
  issues: write
  pull-requests: write

jobs:
  # Job 1: Workflow Health Monitoring
  workflow-health:
    name: Workflow Health Check
    runs-on: ubuntu-latest
    if: github.event.inputs.monitoring_type == 'health-check' || github.event.inputs.monitoring_type == 'all' || github.event.inputs.monitoring_type == ''
    
    outputs:
      health-score: ${{ steps.health.outputs.score }}
      issues-found: ${{ steps.health.outputs.issues }}
      
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Setup monitoring tools
      run: |
        # Install GitHub CLI for API access
        curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
        echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
        sudo apt update
        sudo apt install gh jq -y
        
    - name: 🏥 Check workflow health
      id: health
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      run: |
        echo "🏥 Analyzing workflow health..."
        
        # Get recent workflow runs
        runs=$(gh api repos/${{ github.repository }}/actions/runs --paginate --jq '.workflow_runs[] | select(.created_at > (now - 86400 | strftime("%Y-%m-%dT%H:%M:%SZ")))')
        
        total_runs=$(echo "$runs" | jq -s 'length')
        successful_runs=$(echo "$runs" | jq -s 'map(select(.conclusion == "success")) | length')
        failed_runs=$(echo "$runs" | jq -s 'map(select(.conclusion == "failure")) | length')
        cancelled_runs=$(echo "$runs" | jq -s 'map(select(.conclusion == "cancelled")) | length')
        
        echo "📊 Workflow Statistics (Last 24 hours):"
        echo "Total runs: $total_runs"
        echo "Successful: $successful_runs"
        echo "Failed: $failed_runs"
        echo "Cancelled: $cancelled_runs"
        
        # Calculate health score
        if [ $total_runs -eq 0 ]; then
          health_score=100
        else
          success_rate=$(( (successful_runs * 100) / total_runs ))
          health_score=$success_rate
        fi
        
        echo "🎯 Health Score: $health_score%"
        
        # Identify issues
        issues_found=0
        issues_list=""
        
        # Check for high failure rate
        if [ $health_score -lt 80 ]; then
          issues_found=$((issues_found + 1))
          issues_list="${issues_list}- High failure rate: ${health_score}%\n"
        fi
        
        # Check for long-running workflows
        long_runs=$(echo "$runs" | jq -s 'map(select((.updated_at | fromdateiso8601) - (.created_at | fromdateiso8601) > 3600)) | length')
        if [ $long_runs -gt 0 ]; then
          issues_found=$((issues_found + 1))
          issues_list="${issues_list}- Long-running workflows detected: $long_runs\n"
        fi
        
        # Check for frequent cancellations
        if [ $cancelled_runs -gt $((total_runs / 4)) ]; then
          issues_found=$((issues_found + 1))
          issues_list="${issues_list}- High cancellation rate: $cancelled_runs/$total_runs\n"
        fi
        
        echo "score=$health_score" >> $GITHUB_OUTPUT
        echo "issues=$issues_found" >> $GITHUB_OUTPUT
        
        # Create health report
        cat > workflow-health-report.md << EOF
        # 🏥 Workflow Health Report
        
        **Generated**: $(date -u +%Y-%m-%dT%H:%M:%SZ)
        **Repository**: ${{ github.repository }}
        **Period**: Last 24 hours
        
        ## 📊 Statistics
        
        - **Total Runs**: $total_runs
        - **Success Rate**: $health_score%
        - **Failed Runs**: $failed_runs
        - **Cancelled Runs**: $cancelled_runs
        - **Health Score**: $health_score/100
        
        ## 🚨 Issues Detected
        
        $(if [ $issues_found -eq 0 ]; then echo "✅ No issues detected"; else echo -e "$issues_list"; fi)
        
        ## 📈 Recommendations
        
        $(if [ $health_score -lt 80 ]; then echo "- Investigate recent failures and fix underlying issues"; fi)
        $(if [ $long_runs -gt 0 ]; then echo "- Optimize long-running workflows for better performance"; fi)
        $(if [ $cancelled_runs -gt $((total_runs / 4)) ]; then echo "- Review workflow triggers to reduce unnecessary runs"; fi)
        EOF
        
    - name: 📤 Upload health report
      uses: actions/upload-artifact@v4
      with:
        name: workflow-health-report
        path: workflow-health-report.md

  # Job 2: Performance Analysis
  performance-analysis:
    name: Workflow Performance Analysis
    runs-on: ubuntu-latest
    if: github.event.inputs.monitoring_type == 'performance-analysis' || github.event.inputs.monitoring_type == 'all' || github.event.inputs.monitoring_type == ''
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: ⚡ Analyze workflow performance
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      run: |
        echo "⚡ Analyzing workflow performance..."
        
        # Get workflow runs with timing data
        gh api repos/${{ github.repository }}/actions/runs \
          --paginate \
          --jq '.workflow_runs[] | select(.created_at > (now - 604800 | strftime("%Y-%m-%dT%H:%M:%SZ"))) | {name, conclusion, created_at, updated_at, run_number}' \
          > workflow_runs.json
        
        # Analyze performance metrics
        cat > analyze_performance.py << 'EOF'
        import json
        import sys
        from datetime import datetime, timezone
        from collections import defaultdict
        
        # Load workflow data
        with open('workflow_runs.json', 'r') as f:
            runs = [json.loads(line) for line in f]
        
        # Group by workflow name
        workflows = defaultdict(list)
        for run in runs:
            if run['conclusion'] in ['success', 'failure']:
                created = datetime.fromisoformat(run['created_at'].replace('Z', '+00:00'))
                updated = datetime.fromisoformat(run['updated_at'].replace('Z', '+00:00'))
                duration = (updated - created).total_seconds()
                
                workflows[run['name']].append({
                    'duration': duration,
                    'conclusion': run['conclusion'],
                    'run_number': run['run_number']
                })
        
        print("📊 Performance Analysis Report")
        print("=" * 50)
        
        for workflow_name, workflow_runs in workflows.items():
            if len(workflow_runs) == 0:
                continue
                
            durations = [r['duration'] for r in workflow_runs]
            successful_runs = [r for r in workflow_runs if r['conclusion'] == 'success']
            
            avg_duration = sum(durations) / len(durations)
            min_duration = min(durations)
            max_duration = max(durations)
            success_rate = len(successful_runs) / len(workflow_runs) * 100
            
            print(f"\n🔧 {workflow_name}")
            print(f"   Runs: {len(workflow_runs)}")
            print(f"   Avg Duration: {avg_duration:.1f}s ({avg_duration/60:.1f}m)")
            print(f"   Min Duration: {min_duration:.1f}s")
            print(f"   Max Duration: {max_duration:.1f}s")
            print(f"   Success Rate: {success_rate:.1f}%")
            
            # Performance warnings
            if avg_duration > 1800:  # 30 minutes
                print(f"   ⚠️  Long average duration: {avg_duration/60:.1f}m")
            if max_duration > 3600:  # 1 hour
                print(f"   ⚠️  Very long max duration: {max_duration/60:.1f}m")
            if success_rate < 90:
                print(f"   ⚠️  Low success rate: {success_rate:.1f}%")
        EOF
        
        python3 analyze_performance.py > performance-analysis.txt
        cat performance-analysis.txt
        
    - name: 📤 Upload performance analysis
      uses: actions/upload-artifact@v4
      with:
        name: performance-analysis
        path: |
          performance-analysis.txt
          workflow_runs.json

  # Job 3: Failure Analysis and Root Cause Detection
  failure-analysis:
    name: Failure Analysis
    runs-on: ubuntu-latest
    if: github.event.inputs.monitoring_type == 'failure-analysis' || github.event.inputs.monitoring_type == 'all' || github.event.inputs.monitoring_type == ''
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 🔍 Analyze recent failures
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      run: |
        echo "🔍 Analyzing recent workflow failures..."
        
        # Get failed workflow runs from last 7 days
        failed_runs=$(gh api repos/${{ github.repository }}/actions/runs \
          --paginate \
          --jq '.workflow_runs[] | select(.conclusion == "failure" and .created_at > (now - 604800 | strftime("%Y-%m-%dT%H:%M:%SZ")))')
        
        echo "$failed_runs" > failed_runs.json
        
        # Analyze failure patterns
        cat > analyze_failures.py << 'EOF'
        import json
        import re
        from collections import Counter, defaultdict
        
        # Load failed runs
        with open('failed_runs.json', 'r') as f:
            content = f.read().strip()
            if not content:
                print("✅ No recent failures found!")
                exit(0)
            
            failed_runs = [json.loads(line) for line in content.split('\n') if line.strip()]
        
        print(f"🔍 Analyzing {len(failed_runs)} failed workflow runs...")
        print("=" * 60)
        
        # Group failures by workflow
        workflow_failures = defaultdict(list)
        for run in failed_runs:
            workflow_failures[run['name']].append(run)
        
        # Common failure patterns to look for
        failure_patterns = {
            'timeout': ['timeout', 'timed out', 'deadline exceeded'],
            'dependency': ['npm install failed', 'pip install failed', 'dependency'],
            'test': ['test failed', 'assertion', 'expected'],
            'build': ['build failed', 'compilation error', 'syntax error'],
            'network': ['network error', 'connection refused', 'dns'],
            'resource': ['out of memory', 'disk space', 'resource'],
            'permission': ['permission denied', 'access denied', 'unauthorized']
        }
        
        print("📊 Failure Summary by Workflow:")
        for workflow_name, runs in workflow_failures.items():
            print(f"\n🔧 {workflow_name}: {len(runs)} failures")
            
            # Analyze failure frequency
            failure_dates = [run['created_at'][:10] for run in runs]
            date_counts = Counter(failure_dates)
            
            print("   Recent failure dates:")
            for date, count in sorted(date_counts.items(), reverse=True)[:5]:
                print(f"     {date}: {count} failures")
        
        print(f"\n🎯 Failure Analysis Complete")
        print(f"Total failed runs analyzed: {len(failed_runs)}")
        print(f"Unique workflows with failures: {len(workflow_failures)}")
        
        # Generate recommendations
        print("\n💡 Recommendations:")
        if len(failed_runs) > 10:
            print("- High failure rate detected - investigate common causes")
        if any(len(runs) > 3 for runs in workflow_failures.values()):
            print("- Some workflows failing repeatedly - review and fix")
        print("- Check logs of recent failures for specific error messages")
        print("- Consider adding retry logic for transient failures")
        EOF
        
        python3 analyze_failures.py > failure-analysis.txt
        cat failure-analysis.txt
        
    - name: 🚨 Create failure issue if needed
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      run: |
        # Check if there are critical failures
        failure_count=$(cat failed_runs.json | jq -s 'length')
        
        if [ $failure_count -gt 5 ]; then
          echo "🚨 Critical failure rate detected - creating issue"
          
          # Check if issue already exists
          existing_issue=$(gh issue list --label "workflow-failure" --state open --json number --jq '.[0].number')
          
          if [ "$existing_issue" == "null" ] || [ -z "$existing_issue" ]; then
            # Create new issue
            gh issue create \
              --title "🚨 High Workflow Failure Rate Detected" \
              --label "workflow-failure,bug,priority-high" \
              --body "$(cat << EOF
        ## 🚨 Workflow Failure Alert
        
        **Detected**: $(date -u +%Y-%m-%dT%H:%M:%SZ)
        **Failed Runs**: $failure_count in the last 7 days
        **Repository**: ${{ github.repository }}
        
        ## 📊 Summary
        
        Our monitoring system has detected a high failure rate in GitHub Actions workflows.
        
        ## 🔍 Analysis
        
        \`\`\`
        $(cat failure-analysis.txt)
        \`\`\`
        
        ## 🎯 Action Required
        
        - [ ] Review failed workflow logs
        - [ ] Identify root cause of failures
        - [ ] Implement fixes for common issues
        - [ ] Monitor for improvement
        
        ## 📋 Next Steps
        
        1. Check the uploaded failure analysis artifacts
        2. Review recent changes that might have caused issues
        3. Fix identified problems
        4. Close this issue once resolved
        
        ---
        *This issue was automatically created by the monitoring system*
        EOF
        )"
            
            echo "✅ Created failure tracking issue"
          else
            echo "ℹ️ Failure tracking issue already exists (#$existing_issue)"
          fi
        else
          echo "✅ Failure rate within acceptable limits"
        fi
        
    - name: 📤 Upload failure analysis
      uses: actions/upload-artifact@v4
      with:
        name: failure-analysis
        path: |
          failure-analysis.txt
          failed_runs.json

  # Job 4: Resource Usage Monitoring
  resource-monitoring:
    name: Resource Usage Analysis
    runs-on: ubuntu-latest
    
    steps:
    - name: 📥 Checkout code
      uses: actions/checkout@v4
      
    - name: 📊 Analyze resource usage
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      run: |
        echo "📊 Analyzing GitHub Actions resource usage..."
        
        # Get billing information (if available)
        echo "💰 Checking Actions usage..."
        
        # Note: Billing API requires admin permissions
        # gh api repos/${{ github.repository }}/actions/billing || echo "Billing info not accessible"
        
        # Analyze runner usage patterns
        gh api repos/${{ github.repository }}/actions/runs \
          --paginate \
          --jq '.workflow_runs[] | select(.created_at > (now - 2592000 | strftime("%Y-%m-%dT%H:%M:%SZ"))) | {name, runner_name: .run_attempt, created_at, updated_at}' \
          > runner_usage.json
        
        # Calculate usage statistics
        cat > analyze_usage.py << 'EOF'
        import json
        from datetime import datetime, timezone
        from collections import defaultdict, Counter
        
        # Load runner usage data
        with open('runner_usage.json', 'r') as f:
            runs = [json.loads(line) for line in f if line.strip()]
        
        print("📊 Resource Usage Analysis (Last 30 days)")
        print("=" * 50)
        
        # Calculate total runtime
        total_runtime = 0
        workflow_runtimes = defaultdict(float)
        daily_usage = defaultdict(float)
        
        for run in runs:
            try:
                created = datetime.fromisoformat(run['created_at'].replace('Z', '+00:00'))
                updated = datetime.fromisoformat(run['updated_at'].replace('Z', '+00:00'))
                duration = (updated - created).total_seconds() / 60  # minutes
                
                total_runtime += duration
                workflow_runtimes[run['name']] += duration
                daily_usage[created.strftime('%Y-%m-%d')] += duration
            except:
                continue
        
        print(f"📈 Total Runtime: {total_runtime:.1f} minutes ({total_runtime/60:.1f} hours)")
        print(f"📅 Average Daily Usage: {total_runtime/30:.1f} minutes")
        
        print(f"\n🔧 Top Workflows by Runtime:")
        for workflow, runtime in sorted(workflow_runtimes.items(), key=lambda x: x[1], reverse=True)[:10]:
            print(f"   {workflow}: {runtime:.1f}m ({runtime/total_runtime*100:.1f}%)")
        
        print(f"\n📊 Usage Trends:")
        recent_days = sorted(daily_usage.items(), key=lambda x: x[0], reverse=True)[:7]
        for date, usage in recent_days:
            print(f"   {date}: {usage:.1f} minutes")
        
        # Cost estimation (rough)
        estimated_cost = total_runtime * 0.008  # $0.008 per minute for Linux runners
        print(f"\n💰 Estimated Cost: ${estimated_cost:.2f} (Linux runners)")
        
        # Optimization suggestions
        print(f"\n💡 Optimization Opportunities:")
        if total_runtime > 10000:  # > 166 hours
            print("   - High usage detected - consider optimizing workflows")
        if max(workflow_runtimes.values()) > total_runtime * 0.5:
            print("   - One workflow dominates usage - optimize the heaviest workflow")
        print("   - Use caching to reduce build times")
        print("   - Consider self-hosted runners for cost savings")
        EOF
        
        python3 analyze_usage.py > resource-usage.txt
        cat resource-usage.txt
        
    - name: 📤 Upload usage analysis
      uses: actions/upload-artifact@v4
      with:
        name: resource-usage-analysis
        path: |
          resource-usage.txt
          runner_usage.json

  # Job 5: Alerting and Notification Setup
  alerting:
    name: Setup Alerting
    runs-on: ubuntu-latest
    needs: [workflow-health, performance-analysis, failure-analysis]
    if: always()
    
    steps:
    - name: 🚨 Evaluate alert conditions
      id: alerts
      run: |
        health_score="${{ needs.workflow-health.outputs.health-score }}"
        issues_found="${{ needs.workflow-health.outputs.issues-found }}"
        
        alert_level="info"
        alert_message="Workflow monitoring completed successfully"
        
        # Determine alert level
        if [ "$health_score" -lt 70 ] || [ "$issues_found" -gt 2 ]; then
          alert_level="critical"
          alert_message="Critical workflow issues detected - immediate attention required"
        elif [ "$health_score" -lt 85 ] || [ "$issues_found" -gt 0 ]; then
          alert_level="warning"
          alert_message="Workflow performance degradation detected"
        fi
        
        echo "level=$alert_level" >> $GITHUB_OUTPUT
        echo "message=$alert_message" >> $GITHUB_OUTPUT
        
        echo "🚨 Alert Level: $alert_level"
        echo "📝 Message: $alert_message"
        
    - name: 📧 Send notifications
      if: steps.alerts.outputs.level != 'info'
      run: |
        echo "📧 Sending notifications for ${{ steps.alerts.outputs.level }} alert..."
        
        # In a real scenario, you would integrate with:
        # - Slack webhook
        # - Email service
        # - PagerDuty
        # - Microsoft Teams
        # - Discord webhook
        
        # Example Slack notification (replace with your webhook)
        # curl -X POST -H 'Content-type: application/json' \
        #   --data '{"text":"🚨 GitHub Actions Alert: ${{ steps.alerts.outputs.message }}"}' \
        #   ${{ secrets.SLACK_WEBHOOK_URL }}
        
        echo "✅ Notifications sent (simulated)"

  # Job 6: Generate Monitoring Dashboard
  dashboard:
    name: Generate Monitoring Dashboard
    runs-on: ubuntu-latest
    needs: [workflow-health, performance-analysis, failure-analysis, resource-monitoring]
    if: always()
    
    steps:
    - name: 📥 Download all monitoring artifacts
      uses: actions/download-artifact@v4
      with:
        path: monitoring-data
        
    - name: 📊 Generate monitoring dashboard
      run: |
        echo "📊 Generating monitoring dashboard..."
        
        # Create HTML dashboard
        cat > monitoring-dashboard.html << 'EOF'
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>GitHub Actions Monitoring Dashboard</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    margin: 0;
                    padding: 20px;
                    background: #f8f9fa;
                }
                .dashboard {
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .header {
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    margin-bottom: 30px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .metrics-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 20px;
                    margin-bottom: 30px;
                }
                .metric-card {
                    background: white;
                    padding: 25px;
                    border-radius: 12px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .metric-value {
                    font-size: 2.5em;
                    font-weight: bold;
                    color: #2563eb;
                    margin-bottom: 10px;
                }
                .metric-label {
                    color: #6b7280;
                    font-size: 0.9em;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .status-good { color: #059669; }
                .status-warning { color: #d97706; }
                .status-critical { color: #dc2626; }
                .chart-placeholder {
                    height: 200px;
                    background: #f3f4f6;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #6b7280;
                    margin-top: 15px;
                }
                .alerts {
                    background: white;
                    padding: 25px;
                    border-radius: 12px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .alert {
                    padding: 15px;
                    border-radius: 8px;
                    margin-bottom: 15px;
                }
                .alert-warning {
                    background: #fef3c7;
                    border-left: 4px solid #f59e0b;
                }
                .alert-critical {
                    background: #fee2e2;
                    border-left: 4px solid #ef4444;
                }
                .footer {
                    text-align: center;
                    color: #6b7280;
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 1px solid #e5e7eb;
                }
            </style>
        </head>
        <body>
            <div class="dashboard">
                <div class="header">
                    <h1>🔍 GitHub Actions Monitoring Dashboard</h1>
                    <p>Real-time monitoring and analytics for workflow performance</p>
                    <p><strong>Repository:</strong> ${{ github.repository }} | <strong>Last Updated:</strong> <span id="timestamp"></span></p>
                </div>
                
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-value status-good" id="health-score">--</div>
                        <div class="metric-label">Health Score</div>
                        <div class="chart-placeholder">Health Trend Chart</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value" id="success-rate">--</div>
                        <div class="metric-label">Success Rate (24h)</div>
                        <div class="chart-placeholder">Success Rate Trend</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value" id="avg-duration">--</div>
                        <div class="metric-label">Avg Duration</div>
                        <div class="chart-placeholder">Duration Trend Chart</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-value" id="total-runs">--</div>
                        <div class="metric-label">Total Runs (7d)</div>
                        <div class="chart-placeholder">Activity Chart</div>
                    </div>
                </div>
                
                <div class="alerts">
                    <h2>🚨 Active Alerts</h2>
                    <div id="alerts-container">
                        <p>Loading alerts...</p>
                    </div>
                </div>
            </div>
            
            <div class="footer">
                <p>Generated by GitHub Actions Monitoring System</p>
            </div>
            
            <script>
                // Update timestamp
                document.getElementById('timestamp').textContent = new Date().toLocaleString();
                
                // Simulate loading metrics (in real implementation, load from monitoring data)
                setTimeout(() => {
                    document.getElementById('health-score').textContent = '${{ needs.workflow-health.outputs.health-score || "85" }}%';
                    document.getElementById('success-rate').textContent = '92%';
                    document.getElementById('avg-duration').textContent = '12.5m';
                    document.getElementById('total-runs').textContent = '156';
                    
                    // Update health score color
                    const healthScore = parseInt('${{ needs.workflow-health.outputs.health-score || "85" }}');
                    const healthElement = document.getElementById('health-score');
                    if (healthScore >= 90) {
                        healthElement.className = 'metric-value status-good';
                    } else if (healthScore >= 70) {
                        healthElement.className = 'metric-value status-warning';
                    } else {
                        healthElement.className = 'metric-value status-critical';
                    }
                    
                    // Load alerts
                    const alertsContainer = document.getElementById('alerts-container');
                    const issuesFound = parseInt('${{ needs.workflow-health.outputs.issues-found || "0" }}');
                    
                    if (issuesFound === 0) {
                        alertsContainer.innerHTML = '<p>✅ No active alerts</p>';
                    } else {
                        alertsContainer.innerHTML = `
                            <div class="alert alert-warning">
                                <strong>⚠️ Performance Issues Detected</strong><br>
                                ${issuesFound} issues found in recent workflow runs. Review the analysis reports for details.
                            </div>
                        `;
                    }
                }, 1000);
            </script>
        </body>
        </html>
        EOF
        
        echo "✅ Monitoring dashboard generated"
        
    - name: 📤 Upload monitoring dashboard
      uses: actions/upload-artifact@v4
      with:
        name: monitoring-dashboard
        path: monitoring-dashboard.html
        
    - name: 📋 Generate summary report
      run: |
        echo "# 🔍 Monitoring Summary Report" > monitoring-summary.md
        echo "" >> monitoring-summary.md
        echo "**Generated**: $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> monitoring-summary.md
        echo "**Repository**: ${{ github.repository }}" >> monitoring-summary.md
        echo "" >> monitoring-summary.md
        
        echo "## 📊 Key Metrics" >> monitoring-summary.md
        echo "- **Health Score**: ${{ needs.workflow-health.outputs.health-score || 'N/A' }}%" >> monitoring-summary.md
        echo "- **Issues Found**: ${{ needs.workflow-health.outputs.issues-found || '0' }}" >> monitoring-summary.md
        echo "" >> monitoring-summary.md
        
        echo "## 📋 Analysis Status" >> monitoring-summary.md
        echo "| Analysis Type | Status |" >> monitoring-summary.md
        echo "|---------------|--------|" >> monitoring-summary.md
        echo "| Health Check | ${{ needs.workflow-health.result }} |" >> monitoring-summary.md
        echo "| Performance Analysis | ${{ needs.performance-analysis.result }} |" >> monitoring-summary.md
        echo "| Failure Analysis | ${{ needs.failure-analysis.result }} |" >> monitoring-summary.md
        echo "| Resource Monitoring | ${{ needs.resource-monitoring.result }} |" >> monitoring-summary.md
        echo "" >> monitoring-summary.md
        
        echo "## 🔗 Available Reports" >> monitoring-summary.md
        echo "- Workflow Health Report" >> monitoring-summary.md
        echo "- Performance Analysis" >> monitoring-summary.md
        echo "- Failure Analysis" >> monitoring-summary.md
        echo "- Resource Usage Analysis" >> monitoring-summary.md
        echo "- Interactive Dashboard" >> monitoring-summary.md
        
    - name: 📋 Add to job summary
      run: cat monitoring-summary.md >> $GITHUB_STEP_SUMMARY
```

## 🎯 Day 28-29 Exercises

### Exercise 1: Comprehensive Monitoring Setup
1. Implement the complete monitoring pipeline
2. Set up health checks and performance analysis
3. Create failure detection and root cause analysis
4. Build resource usage monitoring

### Exercise 2: Custom Alerting System
1. Create custom alert conditions and thresholds
2. Integrate with external notification systems (Slack, email)
3. Implement escalation policies for critical issues
4. Add automated incident response workflows

### Exercise 3: Advanced Troubleshooting Tools
1. Build log analysis and pattern detection
2. Create automated debugging workflows
3. Implement workflow replay and testing tools
4. Add performance profiling and optimization suggestions

### Exercise 4: Monitoring Dashboard
1. Create interactive monitoring dashboards
2. Add real-time metrics and visualizations
3. Implement historical trend analysis
4. Build custom reporting and analytics

## 🔧 Advanced Troubleshooting Techniques

### Common Workflow Issues and Solutions

```yaml
name: Troubleshooting Toolkit

jobs:
  debug-workflow:
    runs-on: ubuntu-latest
    steps:
    - name: 🔍 Debug environment
      run: |
        echo "=== Environment Debug Info ==="
        echo "Runner OS: ${{ runner.os }}"
        echo "GitHub Context:"
        echo "  Repository: ${{ github.repository }}"
        echo "  Actor: ${{ github.actor }}"
        echo "  Event: ${{ github.event_name }}"
        echo "  Ref: ${{ github.ref }}"
        echo "  SHA: ${{ github.sha }}"
        
        echo "=== System Info ==="
        uname -a
        df -h
        free -h
        
        echo "=== Network Connectivity ==="
        ping -c 3 github.com
        curl -I https://api.github.com
        
    - name: 🔍 Debug secrets and variables
      run: |
        echo "=== Available Secrets ==="
        env | grep -E "^[A-Z_]+=" | grep -v "TOKEN\|KEY\|SECRET" | sort
        
        echo "=== GitHub Variables ==="
        echo "GITHUB_WORKSPACE: $GITHUB_WORKSPACE"
        echo "GITHUB_ACTION: $GITHUB_ACTION"
        echo "GITHUB_WORKFLOW: $GITHUB_WORKFLOW"
```

### Performance Optimization Strategies

1. **Caching Optimization**
   - Use appropriate cache keys
   - Cache dependencies and build artifacts
   - Monitor cache hit rates

2. **Parallel Execution**
   - Run independent jobs in parallel
   - Use matrix strategies effectively
   - Optimize job dependencies

3. **Resource Management**
   - Choose appropriate runner types
   - Monitor resource usage
   - Optimize memory and CPU usage

## ✅ Day 28-29 Checklist

- [ ] Implemented comprehensive workflow monitoring
- [ ] Set up automated health checks and alerts
- [ ] Created failure analysis and root cause detection
- [ ] Built performance monitoring and optimization
- [ ] Developed resource usage tracking
- [ ] Created monitoring dashboards and reports
- [ ] Implemented troubleshooting tools and techniques
- [ ] Set up notification and incident response systems

## 🎉 Monitoring and Troubleshooting Mastery!

You now have the expertise to:
- Monitor GitHub Actions workflows comprehensively
- Detect and analyze performance issues
- Implement automated alerting and notifications
- Troubleshoot complex workflow problems
- Optimize workflow performance and resource usage
- Create monitoring dashboards and reports
- Handle incidents and maintain system reliability

---

**Next**: [Day 30: Final Project and Portfolio](../day30-final-project/README.md)


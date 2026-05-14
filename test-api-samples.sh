#!/bin/bash

# Review Analytics API Test Samples
# Make sure the backend is running: podman-compose up -d

API_URL="http://localhost:3001"
API_KEY="your-secret-api-key-change-this-in-production"  # Must match .env file

echo "🧪 Testing Review Analytics API"
echo "================================"
echo ""

# Test 1: Health Check
echo "1️⃣  Health Check"
echo "----------------"
curl -s "${API_URL}/health" | jq .
echo ""
echo ""

# Test 2: Impact Analysis Event
echo "2️⃣  POST Impact Analysis Event"
echo "------------------------------"
curl -X POST "${API_URL}/api/v1/analytics" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
  "eventType": "analyzeimpact",
  "github": {
    "type": "issue",
    "number": 123,
    "title": "Add payment refund functionality",
    "url": "https://github.com/owner/backend-api/issues/123",
    "repository": "owner/backend-api",
    "author": "charlie.dev",
    "labels": ["enhancement", "payment"]
  },
  "cost": {
    "coinsUsed": 87.3,
    "dollarsUsed": 0.0873,
    "operation": "impact analysis"
  },
  "impact": {
    "riskScore": 0.65,
    "riskLevel": "medium-high",
    "directDependencies": 5,
    "downstreamImpact": 12,
    "testCoverage": {
      "status": "partial",
      "filesFound": 3,
      "needsUpdate": 2
    },
    "apiEndpoints": {
      "total": 3,
      "new": 1,
      "modified": 2,
      "breaking": 0
    },
    "databaseChanges": {
      "tablesAffected": 2,
      "schemaChanges": 0
    },
    "recommendationsCount": 6,
    "highPriorityRecommendations": 2,
    "affectedComponents": [
      "src/payment/processor.py",
      "src/api/payment_routes.py",
      "src/models/transaction.py"
    ]
  },
  "metadata": {
    "triggeredBy": "alice.dev",
    "duration": 180,
    "status": "success",
    "workflowRun": {
      "id": "1234567890",
      "url": "https://github.com/owner/backend-api/actions/runs/1234567890"
    },
    "fixiumVersion": "1.0.0"
  }
}' | jq .
echo ""
echo ""

# Test 3: Code Review Event
echo "3️⃣  POST Code Review Event"
echo "--------------------------"
curl -X POST "${API_URL}/api/v1/analytics" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
  "eventType": "review",
  "github": {
    "type": "pr",
    "number": 512,
    "title": "Add analytics tracking for dashboard events",
    "url": "https://github.com/owner/frontend-web/pull/512",
    "repository": "owner/frontend-web",
    "author": "alice.dev",
    "branch": "feature/analytics-tracking",
    "baseBranch": "main",
    "labels": ["enhancement", "frontend"]
  },
  "cost": {
    "coinsUsed": 68.5,
    "dollarsUsed": 0.0685,
    "operation": "code review"
  },
  "review": {
    "totalFindings": 10,
    "critical": 0,
    "high": 2,
    "medium": 5,
    "low": 3,
    "filesReviewed": 8,
    "linesReviewed": 450,
    "findingsByType": {
      "bug": 3,
      "security": 1,
      "maintainability": 4,
      "performance": 2
    },
    "filters": {
      "severity": ["high", "medium", "low"]
    }
  },
  "metadata": {
    "triggeredBy": "john.doe",
    "duration": 120,
    "status": "success",
    "fixiumVersion": "1.0.0"
  }
}' | jq .
echo ""
echo ""

# Test 4: Documentation Analysis Event
echo "4️⃣  POST Documentation Analysis Event"
echo "-------------------------------------"
curl -X POST "${API_URL}/api/v1/analytics" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
  "eventType": "updatedocs",
  "github": {
    "type": "pr",
    "number": 513,
    "title": "Add new payment API endpoints",
    "url": "https://github.com/owner/backend-api/pull/513",
    "repository": "owner/backend-api",
    "author": "bob.dev",
    "branch": "feature/payment-api",
    "baseBranch": "main"
  },
  "cost": {
    "coinsUsed": 45.2,
    "dollarsUsed": 0.0452,
    "operation": "documentation analysis"
  },
  "documentation": {
    "classification": {
      "type": "major",
      "confidence": "high",
      "reasoning": "New API endpoints require documentation"
    },
    "filesAnalyzed": 5,
    "suggestionsCount": 8,
    "highPriority": 3,
    "mediumPriority": 4,
    "lowPriority": 1,
    "affectedFiles": [
      "README.md",
      "docs/API.md",
      "docs/authentication.md"
    ],
    "forced": false
  },
  "metadata": {
    "triggeredBy": "alice.dev",
    "duration": 95,
    "status": "success"
  }
}' | jq .
echo ""
echo ""

# Test 5: Get Dashboard Summary
echo "5️⃣  GET Dashboard Summary"
echo "------------------------"
curl -s "${API_URL}/api/v1/dashboard/summary" | jq .
echo ""
echo ""

# Test 6: Get Timeline Data
echo "6️⃣  GET Timeline Data (Daily)"
echo "----------------------------"
curl -s "${API_URL}/api/v1/dashboard/timeline?granularity=daily" | jq .
echo ""
echo ""

# Test 7: Get Repository Breakdown
echo "7️⃣  GET Repository Breakdown"
echo "---------------------------"
curl -s "${API_URL}/api/v1/dashboard/repositories" | jq .
echo ""
echo ""

# Test 8: Get Recent Pull Requests
echo "8️⃣  GET Recent Pull Requests"
echo "---------------------------"
curl -s "${API_URL}/api/v1/dashboard/pull-requests?limit=5" | jq .
echo ""
echo ""

echo "✅ All tests complete!"

# Made with Bob

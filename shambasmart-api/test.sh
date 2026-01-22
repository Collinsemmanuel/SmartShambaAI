#!/bin/bash

echo "🧪 Testing ShamabSmart API"
echo "=========================="

API_URL="http://localhost:3001"

# Test health endpoint
echo "Testing health endpoint..."
curl -s "$API_URL/health" | jq '.'

if [ $? -eq 0 ]; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed - is the server running?"
    echo "Start with: npm run dev"
    exit 1
fi

echo ""
echo "🎯 API is running and ready for testing!"
echo ""
echo "Next steps:"
echo "1. Set up Supabase database with schema.sql"
echo "2. Test registration: POST /api/auth/register"
echo "3. Test login: POST /api/auth/login"
echo "4. Test courses: GET /api/courses"

#!/bin/bash

echo "🚀 ShamabSmart API Setup"
echo "========================"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this from the shambasmart-api directory"
    exit 1
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env from template..."
    cp .env.example .env
    echo "✅ .env created - please fill in your credentials"
    echo ""
    echo "Required:"
    echo "- SUPABASE_URL (from your Supabase project)"
    echo "- SUPABASE_ANON_KEY (from your Supabase project)"
    echo "- SUPABASE_SERVICE_KEY (from your Supabase project)"
    echo ""
    echo "Edit .env file and run this script again"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build TypeScript
echo "🔨 Building TypeScript..."
npm run build

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Make sure your Supabase database is set up (run ../database/schema.sql)"
echo "2. Start development server: npm run dev"
echo "3. Test API: curl http://localhost:3001/health"
echo ""
echo "📚 Available commands:"
echo "- npm run dev    # Start development server"
echo "- npm run build  # Build TypeScript"
echo "- npm start      # Start production server"

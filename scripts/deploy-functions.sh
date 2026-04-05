#!/bin/bash

# Deploy all Edge Functions to Supabase
# Usage: bash scripts/deploy-functions.sh

PROJECT_ID="acdatgionrxtfrmyziup"

echo "🚀 Deploying Edge Functions to Supabase..."
echo "Project ID: $PROJECT_ID"
echo ""

# Deploy each function
functions=("analyze-food" "save-meal" "get-meals" "delete-meal")

for func in "${functions[@]}"; do
  echo "📦 Deploying $func..."
  npx supabase functions deploy "$func" --project-id "$PROJECT_ID"
  
  if [ $? -eq 0 ]; then
    echo "✓ $func deployed successfully"
  else
    echo "❌ Failed to deploy $func"
  fi
  echo ""
done

echo "🎉 Edge Functions deployment complete!"
echo ""
echo "To test Edge Functions locally:"
echo "  npx supabase functions serve"

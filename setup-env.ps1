# AI Resume Builder - Environment Setup Script
Write-Host "🚀 AI Resume Builder - Environment Setup" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local exists
if (Test-Path ".env.local") {
    Write-Host "⚠️  .env.local already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y") {
        Write-Host "❌ Setup cancelled" -ForegroundColor Red
        exit
    }
}

Write-Host "📝 Creating .env.local file..." -ForegroundColor Green

$envContent = @"
# MongoDB Connection String
# Get from: https://www.mongodb.com/cloud/atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/airesume

# JWT Secret (DO NOT SHARE - KEEP SECRET)
JWT_SECRET=your-secret-key

# Google Gemini AI API Key
# Get from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Stripe Keys (Optional - for payments)
# Get from: https://dashboard.stripe.com/apikeys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
"@

# Create the file
$envContent | Out-File -FilePath ".env.local" -Encoding utf8

Write-Host "✅ .env.local file created successfully!" -ForegroundColor Green
Write-Host ""

# Now ask user to fill in the values
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Open .env.local and replace the placeholder values" -ForegroundColor White
Write-Host "2. Get MongoDB URI from: https://www.mongodb.com/cloud/atlas" -ForegroundColor White
Write-Host "3. Get Gemini API key from: https://makersuite.google.com/app/apikey" -ForegroundColor White
Write-Host "4. Restart the dev server: pnpm dev" -ForegroundColor White
Write-Host ""

$openFile = Read-Host "Do you want to open .env.local now? (Y/n)"
if ($openFile -ne "n") {
    notepad ".env.local"
}

Write-Host ""
Write-Host "✨ Setup complete! Don't forget to:" -ForegroundColor Green
Write-Host "   1. Fill in your actual API keys in .env.local" -ForegroundColor Yellow
Write-Host "   2. Clear browser cookies/storage" -ForegroundColor Yellow
Write-Host "   3. Restart: pnpm dev" -ForegroundColor Yellow
Write-Host ""


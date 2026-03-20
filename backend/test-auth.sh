#!/bin/bash

echo "🧪 Testing SignalVault Authentication"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

API_URL="http://localhost:5000/api/v1"

echo "📝 Test Accounts Available:"
echo "   1. jaihladn@fjnf.com"
echo "   2. jayalde@fmvi.com"
echo "   3. test@example.com"
echo "   4. demo@signalvault.com"
echo ""

# You need to replace with actual credentials
EMAIL="jaihladn@fjnf.com"
PASSWORD="password123"

echo "🔐 Attempting login with: $EMAIL"
echo ""

# Attempt login
RESPONSE=$(curl -s -c cookies.txt -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"$PASSWORD\"}")

SUCCESS=$(echo $RESPONSE | grep -o '"success":true' || echo "")

if [ -n "$SUCCESS" ]; then
  echo -e "${GREEN}✅ Login successful!${NC}"
  echo ""

  # Extract token
  TOKEN=$(echo $RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
  echo "🔑 Token: ${TOKEN:0:50}..."
  echo ""

  # Test fetching signals
  echo "📊 Fetching your signals..."
  SIGNALS=$(curl -s -b cookies.txt "$API_URL/signals/my")

  SIGNAL_COUNT=$(echo $SIGNALS | grep -o '"data":\[' | wc -l)

  if [ $SIGNAL_COUNT -gt 0 ]; then
    echo -e "${GREEN}✅ Signals fetched successfully!${NC}"
    echo "$SIGNALS" | python -m json.tool 2>/dev/null || echo "$SIGNALS"
  else
    echo -e "${RED}❌ No signals found or error fetching${NC}"
    echo "$SIGNALS"
  fi

  echo ""
  echo "=========================================="
  echo -e "${GREEN}🎉 Authentication is working!${NC}"
  echo ""
  echo "To fix your browser:"
  echo "1. Open http://localhost:3000/auth/login"
  echo "2. Login with: $EMAIL"
  echo "3. Your signals will appear!"
  echo ""

  # Cleanup
  rm -f cookies.txt
else
  echo -e "${RED}❌ Login failed!${NC}"
  echo ""
  echo "Response: $RESPONSE"
  echo ""
  echo "💡 Possible reasons:"
  echo "   - Wrong password"
  echo "   - Account doesn't exist"
  echo "   - Backend server not running"
  echo ""
  echo "Please try logging in manually at:"
  echo "http://localhost:3000/auth/login"
fi

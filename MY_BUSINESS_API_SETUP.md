# Google My Business API Setup Guide

## Overview
Your Firebase function has been updated to support **Google My Business API** which can fetch **ALL reviews** (not just 5 like Places API). The function will:

1. **Try My Business API first** (all reviews)
2. **Fallback to Places API** (5 reviews) if My Business fails

## Required Setup

### 1. Enable Google My Business API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (same as Firebase)
3. Navigate to **APIs & Services > Library**
4. Search for **"My Business Business Management API"**
5. Click **Enable**

### 2. Set up OAuth 2.0 Credentials

Since My Business API requires OAuth, you need:

1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth 2.0 Client ID**
3. Choose **Web application**
4. Add authorized redirect URIs (for your domain)
5. Download the credentials JSON file

### 3. Get Account ID and Location ID

You'll need to find your My Business account and location IDs:

```bash
# Install Google Cloud SDK if not already installed
# Then authenticate:
gcloud auth login

# List your My Business accounts
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://mybusiness.googleapis.com/v4/accounts"

# List locations for your account (replace ACCOUNT_ID)
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://mybusiness.googleapis.com/v4/accounts/{ACCOUNT_ID}/locations"
```

### 4. Generate Access Token

For production, you'll need to implement OAuth flow. For testing, you can generate a temporary token:

```bash
# Get temporary access token (expires in 1 hour)
gcloud auth print-access-token
```

### 5. Update Firebase Secrets

Update your `.env.firebase` file with the new secrets:

```bash
# Add these new lines to .env.firebase:
GOOGLE_ACCOUNT_ID=your_account_id_here
GOOGLE_LOCATION_ID=your_location_id_here
GOOGLE_ACCESS_TOKEN=your_oauth_access_token_here
```

Then run the setup script:

```bash
./set-firebase-secrets.sh
```

### 6. Deploy Updated Function

```bash
cd my-reviews-function
firebase deploy --only functions
```

## Testing

Test your function to see which API it uses:

```bash
# Check the response - look for "data_source" field
curl https://us-central1-goldblum-reviews.cloudfunctions.net/getReviews
```

Response will include:
```json
{
  "data_source": "my-business",  // or "places"
  "reviews": [...],              // All reviews if My Business works
  "cache_info": {
    "data_source": "my-business"
  }
}
```

## OAuth 2.0 Production Implementation

For production, you'll need to implement proper OAuth flow instead of manual tokens:

1. **Server-side OAuth flow** to get refresh tokens
2. **Token refresh logic** in your Firebase function
3. **Secure token storage** (Firebase Firestore or similar)

## Benefits

✅ **All Reviews**: Get complete review history, not just 5  
✅ **Automatic Fallback**: Places API backup if My Business fails  
✅ **Same Frontend**: No changes needed to your carousel  
✅ **Better Data**: More comprehensive business insights  

## Limitations

⚠️ **OAuth Required**: More complex authentication  
⚠️ **Business Owner Only**: Must verify business ownership  
⚠️ **Token Expiry**: Access tokens need refresh  
⚠️ **API Quotas**: Different rate limits than Places API  

## Next Steps

1. Enable My Business API in Google Cloud Console
2. Set up OAuth 2.0 credentials
3. Get your account and location IDs
4. Update Firebase secrets with the new credentials
5. Deploy and test

The function will automatically use My Business API if credentials are available, otherwise fall back to Places API.
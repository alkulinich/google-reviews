## Setup Overview

This project supports two Google APIs:
- **Google Places API** (5 reviews limit) - Easier setup
- **Google My Business API** (all reviews) - Requires business ownership verification

## Google Cloud Setup

### Step 0: Install Google Cloud CLI (gcloud)

#### For macOS:
```bash
# Using Homebrew (recommended)
brew install google-cloud-sdk

# Or download installer
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
```

#### For Linux:
```bash
# Download and install
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Or using package manager (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install apt-transport-https ca-certificates gnupg
echo "deb [signed-by=/usr/share/keyrings/cloud.google.gpg] https://packages.cloud.google.com/apt cloud-sdk main" | sudo tee -a /etc/apt/sources.list.d/google-cloud-sdk.list
curl https://packages.cloud.google.com/apt/doc/apt-key.gpg | sudo apt-key --keyring /usr/share/keyrings/cloud.google.gpg add -
sudo apt-get update && sudo apt-get install google-cloud-cli
```

#### For Windows:
```powershell
# Using PowerShell
(New-Object Net.WebClient).DownloadFile("https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe", "$env:Temp\GoogleCloudSDKInstaller.exe")
& $env:Temp\GoogleCloudSDKInstaller.exe
```

#### Initialize gcloud:
```bash
# Initialize and authenticate
gcloud init

# Login to your Google account
gcloud auth login

# Set your project (replace PROJECT_ID with your actual project ID)
gcloud config set project PROJECT_ID

# Verify installation
gcloud --version
```

## Google Places API Setup

### Step 1: Create a Google Cloud Account (if you don't have one)

1. Go to https://console.cloud.google.com
2. Sign in with your Google account
3. Accept the terms of service if prompted
4. You may need to set up billing information (Google requires a payment method, but offers free credits for new users)

## Step 2: Create a New Project

1. In the Google Cloud Console, click the project dropdown at the top of the page (next to "Google Cloud")
2. Click "New Project"
3. Enter a project name (e.g., "My Website Reviews")
4. Click "Create"
5. Wait a few seconds for the project to be created, then select it from the project dropdown

## Step 3: Enable Places API

1. In the left sidebar, go to "APIs & Services" → "Library" (or use the search bar to find "API Library")
2. In the search bar, type "Places API"
3. Click on "Places API (New)" or "Places API" from the results
4. Click the blue "Enable" button
5. Wait for it to enable (takes a few seconds)

## Step 4: Create API Credentials

1. Go to "APIs & Services" → "Credentials" in the left sidebar
2. Click "+ CREATE CREDENTIALS" at the top
3. Select "API key"
4. Your API key will be created and displayed in a popup
5. **Copy this key immediately** and store it somewhere safe

## Step 5: Restrict Your API Key (Important for Security!)

1. In the popup showing your new key, click "EDIT API KEY" (or close it and click the key name from the credentials list)
2. Under "API restrictions":
   * Select "Restrict key"
   * Check "Places API" from the list
3. Under "Application restrictions":
   * Select "HTTP referrers (web sites)"
   * Click "ADD AN ITEM"
   * Enter your website domain (e.g., `yoursite.tilda.ws/*` or `yourdomain.com/*`)
4. Click "SAVE"

## Important Notes:

* ​**Billing**​: Google requires billing to be enabled, but provides \$200 free credit monthly for Maps/Places
* ​**Pricing**​: Places API costs vary, but basic usage is usually covered by free credits
* ​**Security**​: Never share your API key publicly or commit it to GitHub



## Firebase

### Step 1: Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

### Step 2: Initialize Firebase Project

```bash
mkdir my-reviews-function
cd my-reviews-function
firebase init functions
```

* Select your Google Cloud project
* Choose JavaScript
* Install dependencies when prompted

### Step 3: Install Axios

```bash
cd functions
npm install axios
```

## Step 4: Create .env file
Create `.env` file with this content:

```
GOOGLE_API_KEY=YOUR_API_KEY_HERE
GOOGLE_PLACE_ID=YOUR_PLACE_ID_HERE
```

## How to Find Your Place ID:

1. Go to https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder
2. Search for your business
3. Copy the Place ID
   Good catch! Google is deprecating `functions.config()` in favor of environment variables. Let me update the code to use the modern approach with `.env` files:Now follow these updated steps:

## Step 5: Update .gitignore

Make sure `.env` is in your `.gitignore` to keep secrets safe:

In `.gitignore`, add:

```
.env
.env.*
```

## Step 6: Install dotenv package

```bash
npm install dotenv
```

## Step 7: Update package.json

In `functions/package.json`, add the `dotenv` dependency if not already there:

```json
{
  "dependencies": {
    "firebase-functions": "^5.0.0",
    "axios": "^1.6.0",
    "dotenv": "^16.0.0"
  }
}
```

## Step 8: Deploy

```bash
sh -x set-firebase-secrets.sh
firebase deploy --only functions
```

Firebase will automatically load variables from `.env` file when deploying!

### Step 9: Get Your Function URL

After deployment, Firebase will show you a URL like:

```
https://us-central1-goldblum-reviews.cloudfunctions.net/getReviews
```

## Google My Business API Setup (Optional - For All Reviews)

If you want to fetch **all reviews** instead of just 5, follow these additional steps:

### Prerequisites
- You must **own or manage** the business on Google My Business
- **gcloud CLI** must be installed and configured (see Step 0 above)

### Step 1: Enable My Business API

```bash
# Enable the My Business API
gcloud services enable mybusiness.googleapis.com
```

### Step 2: Find Your Account and Location IDs

```bash
# Get your access token
gcloud auth print-access-token

# List your My Business accounts
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://mybusiness.googleapis.com/v4/accounts"

# Copy the account ID from the response, then list locations
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://mybusiness.googleapis.com/v4/accounts/{ACCOUNT_ID}/locations"
```

### Step 3: Update Firebase Secrets

Add these to your `.env.firebase` file:

```bash
# My Business API credentials
GOOGLE_ACCOUNT_ID=accounts/your_account_id_here
GOOGLE_LOCATION_ID=locations/your_location_id_here
GOOGLE_ACCESS_TOKEN=your_oauth_access_token_here
```

### Step 4: Set Up OAuth 2.0 (Production)

For production use, you'll need proper OAuth setup:

1. Go to Google Cloud Console → APIs & Services → Credentials
2. Create OAuth 2.0 Client ID
3. Download credentials JSON
4. Implement token refresh logic

### Step 5: Deploy Updated Function

```bash
# Update Firebase secrets
./set-firebase-secrets.sh

# Deploy the updated function
firebase deploy --only functions
```

### Step 6: Test Both APIs

```bash
# Test your function - check the response for "data_source" field
curl https://us-central1-goldblum-reviews.cloudfunctions.net/getReviews

# Response will show which API was used:
# "data_source": "my-business" (all reviews) 
# or 
# "data_source": "places" (5 reviews fallback)
```

## Troubleshooting gcloud

### Common Issues:

1. **Authentication Problems**:
```bash
# Re-authenticate
gcloud auth login --update-adc

# Check current authentication
gcloud auth list
```

2. **Project Issues**:
```bash
# List available projects
gcloud projects list

# Set correct project
gcloud config set project YOUR_PROJECT_ID
```

3. **API Access Issues**:
```bash
# Check enabled APIs
gcloud services list --enabled

# Enable missing APIs
gcloud services enable mybusiness.googleapis.com
gcloud services enable places-backend.googleapis.com
```

4. **Permission Issues**:
```bash
# Check current user permissions
gcloud auth list

# Make sure you're using the correct account
gcloud config set account your-email@gmail.com
```

### Useful gcloud Commands:

```bash
# Check configuration
gcloud config list

# Get current access token (expires in 1 hour)
gcloud auth print-access-token

# Update gcloud
gcloud components update

# Get help
gcloud help
```





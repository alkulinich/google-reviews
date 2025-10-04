## Google Places API API key:

## Step 1: Create a Google Cloud Account (if you don't have one)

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





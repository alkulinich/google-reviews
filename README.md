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





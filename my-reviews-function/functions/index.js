// Firebase Cloud Function to fetch Google Reviews
const functions = require("firebase-functions");
const axios = require("axios");

// Modern configuration using environment variables
const {defineSecret} = require("firebase-functions/params");
const apiKey = defineSecret("GOOGLE_API_KEY");
const placeId = defineSecret("GOOGLE_PLACE_ID");
// My Business API secrets
const accountId = defineSecret("GOOGLE_ACCOUNT_ID");
const locationId = defineSecret("GOOGLE_LOCATION_ID");
const accessToken = defineSecret("GOOGLE_ACCESS_TOKEN");

// In-memory cache configuration
const CACHE_DURATION_HOURS = 23;
const CACHE_DURATION_MS = CACHE_DURATION_HOURS * 60 * 60 * 1000;

// In-memory cache storage (persists across function invocations)
let memoryCache = {
  data: null,
  cachedAt: null,
};

/**
 * Helper function to check if in-memory cache is still valid
 * @return {boolean} - True if cache is still valid
 */
function isCacheValid() {
  if (!memoryCache.data || !memoryCache.cachedAt) {
    return false;
  }

  const now = Date.now();
  const cacheAge = now - memoryCache.cachedAt;
  return cacheAge < CACHE_DURATION_MS;
}

/**
 * Helper function to get cache expiration info
 * @return {number} - Hours until cache expires
 */
function getCacheExpirationHours() {
  if (!memoryCache.cachedAt) return 0;

  const now = Date.now();
  const cacheAge = now - memoryCache.cachedAt;
  const remainingMs = CACHE_DURATION_MS - cacheAge;
  return Math.max(0, remainingMs / (1000 * 60 * 60));
}

/**
 * Fetch reviews from Google My Business API (all reviews)
 * @param {string} accountId - Google My Business account ID
 * @param {string} locationId - Google My Business location ID
 * @param {string} accessToken - OAuth 2.0 access token
 * @return {Object} - Reviews data or null if failed
 */
async function fetchMyBusinessReviews(accountId, locationId, accessToken) {
  try {
    const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`;

    const response = await axios.get(url, {
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (response.data && response.data.reviews) {
      const count = response.data.reviews.length;
      console.log(`Fetched ${count} reviews from My Business API`);
      return {
        source: "my-business",
        reviews: response.data.reviews,
        total_count: response.data.reviews.length,
        success: true,
      };
    }

    return null;
  } catch (error) {
    const errorData = (error.response && error.response.data) || error.message;
    console.error("My Business API error:", errorData);
    return null;
  }
}

/**
 * Fetch reviews from Google Places API (fallback - 5 reviews max)
 * @param {string} placeId - Google Places place ID
 * @param {string} apiKey - Google Places API key
 * @return {Object} - Reviews data or null if failed
 */
async function fetchPlacesReviews(placeId, apiKey) {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,reviews,user_ratings_total&key=${apiKey}`;
    const response = await axios.get(url);

    if (response.data.status === "OK") {
      const placeData = response.data.result;
      const reviewCount = (placeData.reviews && placeData.reviews.length) || 0;
      console.log(`Fetched ${reviewCount} reviews from Places API`);

      return {
        source: "places",
        name: placeData.name,
        rating: placeData.rating,
        total_ratings: placeData.user_ratings_total,
        reviews: placeData.reviews || [],
        success: true,
      };
    }

    return null;
  } catch (error) {
    console.error("Places API error:", error.message);
    return null;
  }
}

exports.getReviews = functions.https.onRequest(
    {secrets: [apiKey, placeId, accountId, locationId, accessToken]},
    async (req, res) => {
      const API_KEY = apiKey.value();
      const PLACE_ID = placeId.value();
      const ACCOUNT_ID = accountId.value();
      const LOCATION_ID = locationId.value();
      const ACCESS_TOKEN = accessToken.value();

      // Enable CORS for your Tilda domain
      res.set("Access-Control-Allow-Origin", "*"); // Change to your domain in production: 'https://yourdomain.com'
      res.set("Access-Control-Allow-Methods", "GET");

      if (req.method === "OPTIONS") {
        res.status(204).send("");
        return;
      }

      try {
        // Check for force update parameter
        const forceUpdate = req.query.force === "true" ||
            req.query.force === "1";

        // Check in-memory cache first (unless force update is requested)
        if (!forceUpdate && isCacheValid()) {
          console.log("Serving data from in-memory cache");

          const responseData = {
            ...memoryCache.data,
            cachedAt: new Date(memoryCache.cachedAt).toISOString(),
            cache_info: {
              cached_at: new Date(memoryCache.cachedAt).toISOString(),
              is_cached: true,
              cache_type: "in-memory",
              expires_in_hours: getCacheExpirationHours(),
            },
          };

          res.status(200).json(responseData);
          return;
        }

        if (forceUpdate) {
          console.log("Force update requested, fetching fresh data from API");
        } else {
          console.log("Cache miss or expired, fetching fresh data from API");
        }

        // Try My Business API first, fallback to Places API
        let reviewsResult = null;
        let dataSource = "unknown";

        // Try My Business API first
        if (ACCOUNT_ID && LOCATION_ID && ACCESS_TOKEN) {
          console.log("Attempting to fetch from My Business API...");
          reviewsResult = await fetchMyBusinessReviews(
              ACCOUNT_ID, LOCATION_ID, ACCESS_TOKEN);
          if (reviewsResult && reviewsResult.success) {
            dataSource = "my-business";
          }
        }

        // Fallback to Places API if My Business failed
        if (!reviewsResult || !reviewsResult.success) {
          console.log("Falling back to Places API...");
          reviewsResult = await fetchPlacesReviews(PLACE_ID, API_KEY);
          if (reviewsResult && reviewsResult.success) {
            dataSource = "places";
          }
        }

        if (reviewsResult && reviewsResult.success) {
          const now = new Date();

          // Format the response data based on source
          let reviewsData;
          if (dataSource === "my-business") {
            reviewsData = {
              name: "Business Reviews", // My Business API format
              rating: null, // Calculate from reviews if needed
              total_ratings: reviewsResult.total_count,
              reviews: reviewsResult.reviews,
              fetched_at: now.toISOString(),
              data_source: dataSource,
            };
          } else {
            // Places API format
            reviewsData = {
              name: reviewsResult.name,
              rating: reviewsResult.rating,
              total_ratings: reviewsResult.total_ratings,
              reviews: reviewsResult.reviews,
              fetched_at: now.toISOString(),
              data_source: dataSource,
            };
          }

          // Store in in-memory cache
          memoryCache = {
            data: reviewsData,
            cachedAt: now.getTime(),
          };

          // Add cache info to response
          const responseData = {
            ...reviewsData,
            cachedAt: now.toISOString(),
            cache_info: {
              cached_at: now.toISOString(),
              is_cached: false,
              cache_type: "in-memory",
              expires_in_hours: CACHE_DURATION_HOURS,
              force_updated: forceUpdate || false,
              data_source: dataSource,
            },
          };

          console.log(`Fresh data fetched from ${dataSource}`);
          res.status(200).json(responseData);
        } else {
          res.status(400).json({
            error: "Failed to fetch reviews from both APIs",
            details: "All API sources failed",
          });
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
        res.status(500).json({
          error: "Internal server error",
          message: error.message,
        });
      }
    });

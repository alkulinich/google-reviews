// Firebase Cloud Function to fetch Google Reviews
const functions = require("firebase-functions");
const axios = require("axios");

// Modern configuration using environment variables
const {defineSecret} = require("firebase-functions/params");
const apiKey = defineSecret("GOOGLE_API_KEY");
const placeId = defineSecret("GOOGLE_PLACE_ID");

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

exports.getReviews = functions.https.onRequest(
    {secrets: [apiKey, placeId]},
    async (req, res) => {
      const API_KEY = apiKey.value();
      const PLACE_ID = placeId.value();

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

        // Fetch fresh data from Google Places API
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${PLACE_ID}&fields=name,rating,reviews,user_ratings_total&key=${API_KEY}`;
        const response = await axios.get(url);

        if (response.data.status === "OK") {
          const placeData = response.data.result;
          const now = new Date();

          // Format the response data
          const reviewsData = {
            name: placeData.name,
            rating: placeData.rating,
            total_ratings: placeData.user_ratings_total,
            reviews: placeData.reviews || [],
            fetched_at: now.toISOString(),
          };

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
            },
          };

          console.log("Fresh data fetched and stored in in-memory cache");
          res.status(200).json(responseData);
        } else {
          res.status(400).json({
            error: "Failed to fetch reviews",
            details: response.data.status,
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

const express = require('express');
const router = express.Router();
const spotifyService = require('../services/spotifyService');
const youtubeService = require('../services/youtubeService');
const koreanService = require('../services/koreanService');
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 }); // Cache for 1 hour

router.get('/aggregate/:artistName', async (req, res) => {
  const { artistName } = req.params;
  const cacheKey = `aggregate_${artistName}`;
  
  // Check cache
  let cachedData = cache.get(cacheKey);
  if (cachedData) {
    return res.json(cachedData);
  }
  
  try {
    // Parallel API calls
    const [spotifyData, youtubeData, melonData, genieData] = await Promise.allSettled([
      spotifyService.getArtistMetrics(artistName),
      youtubeService.getArtistMetrics(artistName),
      koreanService.getArtistMetrics(artistName, 'melon'),
      koreanService.getArtistMetrics(artistName, 'genie')
    ]);
    
    const aggregatedData = {
      artist: artistName,
      timestamp: new Date().toISOString(),
      platforms: {
        spotify: spotifyData.status === 'fulfilled' ? spotifyData.value : null,
        youtube: youtubeData.status === 'fulfilled' ? youtubeData.value : null,
        melon: melonData.status === 'fulfilled' ? melonData.value : null,
        genie: genieData.status === 'fulfilled' ? genieData.value : null
      },
      totalMetrics: calculateTotalMetrics({
        spotify: spotifyData.status === 'fulfilled' ? spotifyData.value : null,
        youtube: youtubeData.status === 'fulfilled' ? youtubeData.value : null,
        melon: melonData.status === 'fulfilled' ? melonData.value : null,
        genie: genieData.status === 'fulfilled' ? genieData.value : null
      })
    };
    
    // Store in cache
    cache.set(cacheKey, aggregatedData);
    
    res.json(aggregatedData);
  } catch (error) {
    console.error('Error aggregating metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

function calculateTotalMetrics(data) {
  let totalStreams = 0;
  let platformsWithData = 0;
  
  if (data.spotify) {
    totalStreams += data.spotify.estimatedStreams;
    platformsWithData++;
  }
  if (data.youtube) {
    totalStreams += data.youtube.totalViews;
    platformsWithData++;
  }
  if (data.melon) {
    totalStreams += data.melon.streams;
    platformsWithData++;
  }
  if (data.genie) {
    totalStreams += data.genie.streams;
    platformsWithData++;
  }
  
  return {
    totalStreams: totalStreams,
    platformsCount: platformsWithData,
    averageStreams: platformsWithData > 0 ? totalStreams / platformsWithData : 0
  };
}

module.exports = router;
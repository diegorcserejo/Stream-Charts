const axios = require('axios');

class KoreanMusicService {
  constructor() {
    this.baseURL = 'https://koreachart.com/api/v1'; // Example endpoint
  }

  async getChartData(platform = 'melon', limit = 10) {
    try {
      // Korea Music Chart API integration
      const response = await axios.get(`${this.baseURL}/charts/${platform}`, {
        params: { limit }
      });
      
      return response.data;
    } catch (error) {
      // Fallback mock data for Melon/Genie
      return this.getMockKoreanData(platform);
    }
  }

  async getArtistMetrics(artistName, platform = 'melon') {
    const chartData = await this.getChartData(platform);
    
    // Find artist in charts
    const artistEntry = chartData.find(item => 
      item.artist.toLowerCase().includes(artistName.toLowerCase())
    );
    
    if (artistEntry) {
      return {
        artistName: artistEntry.artist,
        platform: platform.toUpperCase(),
        rank: artistEntry.rank,
        streams: artistEntry.streams || this.estimateStreamsFromRank(artistEntry.rank),
        songTitle: artistEntry.title
      };
    }
    
    return null;
  }

  estimateStreamsFromRank(rank) {
    // Rough estimation based on Korean chart rankings
    const multipliers = {
      1: 5000000, 2: 4000000, 3: 3500000, '4-10': 2000000,
      '11-20': 1000000, '21-50': 500000, '51-100': 100000
    };
    
    if (rank <= 3) return multipliers[rank];
    if (rank <= 10) return multipliers['4-10'];
    if (rank <= 20) return multipliers['11-20'];
    if (rank <= 50) return multipliers['21-50'];
    return multipliers['51-100'];
  }

  getMockKoreanData(platform) {
    // Mock data structure matching Korean chart API
    const mockData = {
      melon: [
        { rank: 1, artist: 'NewJeans', title: 'Ditto', streams: 4800000 },
        { rank: 2, artist: 'IVE', title: 'I AM', streams: 4200000 },
        { rank: 3, artist: 'SEVENTEEN', title: 'Super', streams: 3800000 }
      ],
      genie: [
        { rank: 1, artist: 'NewJeans', title: 'OMG', streams: 3600000 },
        { rank: 2, artist: 'LE SSERAFIM', title: 'Eve', streams: 3100000 }
      ]
    };
    
    return mockData[platform] || mockData.melon;
  }
}

module.exports = new KoreanMusicService();
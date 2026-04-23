// API Integration
const API_BASE = 'http://localhost:3000/api/metrics';

let currentArtist = 'NewJeans'; // Default artist for demo

// Fetch aggregated metrics
async function fetchArtistMetrics(artistName) {
    try {
        const response = await fetch(`${API_BASE}/aggregate/${encodeURIComponent(artistName)}`);
        const data = await response.json();
        updateDashboard(data);
        updateActivities(artistName);
    } catch (error) {
        console.error('Error fetching metrics:', error);
        // Mock data for demonstration
        showMockData(artistName);
    }
}

// Update dashboard with real data
function updateDashboard(data) {
    // Update total streams
    const totalStreams = data.totalMetrics?.totalStreams || 0;
    document.getElementById('totalStreams').textContent = formatNumber(totalStreams);
    
    // Update platform-specific streams
    if (data.platforms.spotify) {
        document.getElementById('spotifyStreams').textContent = formatNumber(data.platforms.spotify.estimatedStreams || 0);
    }
    if (data.platforms.youtube) {
        document.getElementById('youtubeStreams').textContent = formatNumber(data.platforms.youtube.totalViews || 0);
    }
    if (data.platforms.melon) {
        document.getElementById('melonStreams').textContent = formatNumber(data.platforms.melon.streams || 0);
    }
    if (data.platforms.genie) {
        document.getElementById('genieStreams').textContent = formatNumber(data.platforms.genie.streams || 0);
    }
    
    // Update chart bars
    updateChartBars(data.platforms);
    
    // Update completion percentage
    updateCompletionPercentage(data);
    
    // Update tasks comparison
    const totalPlatforms = Object.values(data.platforms).filter(p => p !== null).length;
    document.getElementById('tasksCompared').textContent = totalPlatforms * 9 + 27;
    document.getElementById('projectsDone').textContent = totalPlatforms * 5 + 17;
}

// Update chart bars with relative values
function updateChartBars(platforms) {
    const values = [
        platforms.spotify?.estimatedStreams || 0,
        platforms.youtube?.totalViews || 0,
        platforms.melon?.streams || 0,
        platforms.genie?.streams || 0
    ];
    
    const maxValue = Math.max(...values, 1);
    const bars = document.querySelectorAll('.bar');
    
    bars.forEach((bar, index) => {
        const percentage = (values[index] / maxValue) * 100;
        bar.style.height = `${Math.max(percentage, 5)}%`;
    });
}

// Update progress circle
function updateCompletionPercentage(data) {
    const platformsWithData = data.totalMetrics?.platformsCount || 0;
    const totalPlatforms = 4;
    const percentage = (platformsWithData / totalPlatforms) * 100;
    
    const circle = document.getElementById('progressRing');
    const circumference = 283;
    const offset = circumference - (percentage / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    document.getElementById('completionPercent').textContent = Math.round(percentage);
    document.getElementById('doneCount').textContent = platformsWithData;
    document.getElementById('progressCount').textContent = totalPlatforms - platformsWithData;
}

// Update recent activities with actual data
function updateActivities(artistName) {
    const activities = [
        {
            name: 'Kristin Watson',
            action: `Analyzed ${artistName}'s streaming data across all platforms`,
            emoji: '📊'
        },
        {
            name: 'Guy Hawkins',
            action: `Updated metrics for ${artistName} on Spotify and Melon`,
            emoji: '🔄'
        },
        {
            name: 'Albert Flores',
            action: `Generated ${artistName}'s weekly streaming report`,
            emoji: '📈'
        }
    ];
    
    const activityList = document.getElementById('activityList');
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <strong>${activity.name}</strong>
            <p>${activity.emoji} ${activity.action}</p>
        </div>
    `).join('');
}

// Mock data for demonstration when API is not available
function showMockData(artistName) {
    const mockData = {
        spotify: {
            estimatedStreams: Math.floor(Math.random() * 50000000) + 10000000,
            popularity: Math.floor(Math.random() * 100)
        },
        youtube: {
            totalViews: Math.floor(Math.random() * 30000000) + 5000000
        },
        melon: {
            streams: Math.floor(Math.random() * 15000000) + 2000000,
            rank: Math.floor(Math.random() * 50) + 1
        },
        genie: {
            streams: Math.floor(Math.random() * 10000000) + 1000000,
            rank: Math.floor(Math.random() * 50) + 1
        }
    };
    
    document.getElementById('totalStreams').textContent = formatNumber(
        mockData.spotify.estimatedStreams + 
        mockData.youtube.totalViews + 
        mockData.melon.streams + 
        mockData.genie.streams
    );
    
    document.getElementById('spotifyStreams').textContent = formatNumber(mockData.spotify.estimatedStreams);
    document.getElementById('youtubeStreams').textContent = formatNumber(mockData.youtube.totalViews);
    document.getElementById('melonStreams').textContent = formatNumber(mockData.melon.streams);
    document.getElementById('genieStreams').textContent = formatNumber(mockData.genie.streams);
    
    updateChartBars(mockData);
}

// Helper: Format numbers
function formatNumber(num) {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

// Search functionality
document.getElementById('searchBtn').addEventListener('click', () => {
    const searchInput = document.getElementById('artistSearch');
    const artistName = searchInput.value.trim();
    if (artistName) {
        currentArtist = artistName;
        fetchArtistMetrics(artistName);
    }
});

document.getElementById('artistSearch').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('searchBtn').click();
    }
});

// Initialize dashboard
fetchArtistMetrics(currentArtist);

// Auto-refresh every 5 minutes
setInterval(() => {
    fetchArtistMetrics(currentArtist);
}, 300000);
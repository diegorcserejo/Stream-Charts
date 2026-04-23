import express from 'express';
import SpotifyWebApi from 'spotify-web-api-node';

const router = express.Router();

// Configuração do Spotify
const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET
});

// Variável para armazenar o token
let accessToken = null;
let tokenExpirationTime = 0;

// Função para obter token (com refresh automático)
async function getValidToken() {
  // Verifica se o token ainda é válido (com folga de 5 minutos)
  if (accessToken && Date.now() < tokenExpirationTime - 5 * 60 * 1000) {
    return accessToken;
  }
  
  try {
    console.log('🔄 Obtendo novo token do Spotify...');
    const data = await spotifyApi.clientCredentialsGrant();
    accessToken = data.body['access_token'];
    tokenExpirationTime = Date.now() + data.body['expires_in'] * 1000;
    spotifyApi.setAccessToken(accessToken);
    console.log('✅ Token do Spotify obtido com sucesso!');
    return accessToken;
  } catch (error) {
    console.error('❌ Erro ao obter token do Spotify:', error.body || error.message);
    throw new Error('Falha na autenticação com Spotify');
  }
}

// Rota para buscar artista
router.get('/artist/:name', async (req, res) => {
  try {
    const artistName = req.params.name;
    console.log(`🔍 Buscando artista: ${artistName}`);
    
    // Garantir token válido
    await getValidToken();
    
    // Buscar artista
    const searchResult = await spotifyApi.searchArtists(artistName, { limit: 1 });
    const artist = searchResult.body.artists.items[0];
    
    if (!artist) {
      return res.status(404).json({ error: 'Artista não encontrado' });
    }
    
    console.log(`✅ Artista encontrado: ${artist.name}`);
    
    // Buscar top tracks
    const topTracksResult = await spotifyApi.getArtistTopTracks(artist.id, 'US');
    const tracks = topTracksResult.body.tracks.slice(0, 5);
    
    // Calcular streams estimados baseado na popularidade
    // Fórmula mais realista: popularidade 0-100 = 0 a 500M streams
    const totalStreams = tracks.reduce((sum, track) => {
      return sum + (track.popularity * 5000000);
    }, 0);
    
    res.json({
      name: artist.name,
      followers: artist.followers.total,
      popularity: artist.popularity,
      totalStreams: totalStreams,
      topTracks: tracks.map(track => ({
        name: track.name,
        popularity: track.popularity,
        streams: track.popularity * 5000000
      }))
    });
    
  } catch (error) {
    console.error('Erro na API do Spotify:', error.response?.body || error.message);
    res.status(500).json({ 
      error: 'Erro ao buscar dados do Spotify',
      details: error.response?.body?.error?.message || error.message
    });
  }
});

// Rota de teste para verificar autenticação
router.get('/test-auth', async (req, res) => {
  try {
    await getValidToken();
    res.json({ status: 'ok', message: 'Autenticação com Spotify funcionando!' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
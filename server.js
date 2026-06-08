const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.post('/api/download', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const response = await axios.post('https://tikwm.com/api/', new URLSearchParams({
      url: url,
      hd: '1'
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'Referer': 'https://tikwm.com/'
      }
    });

    const data = response.data;

    if (data.code !== 0) {
      return res.status(400).json({ error: data.msg || 'Failed to fetch video' });
    }

    const videoData = data.data;
    const videoUrl = videoData.hdplay || videoData.play;

    res.json({
      success: true,
      videoUrl,
      title: videoData.title || 'TikTok Video',
      author: videoData.author?.nickname || 'Unknown',
      cover: videoData.cover,
      music: videoData.music,
      duration: videoData.duration,
      likes: videoData.digg_count,
      shares: videoData.share_count,
      comments: videoData.comment_count,
      plays: videoData.play_count
    });
  } catch (error) {
    console.error('Download error:', error.message);
    res.status(500).json({ error: 'Failed to download video. Please check the URL and try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

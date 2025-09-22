// src/components/MediaHub/MediaPreviewCard/MediaPreviewCard.jsx
import React, { useState, useRef } from 'react';
import WavesurferPlayer from '@wavesurfer/react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Audiotrack,
  OndemandVideo
} from '@mui/icons-material';

const getYouTubeEmbedUrl = (videoId) => {
  return `https://www.youtube.com/embed/${videoId}`;
};

const PreviewWrapper = ({ children, sx = {} }) => (
  <Box
    sx={{
      height: '200px',
      width: '100%',
      backgroundColor: 'action.hover',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: 1,
      '& img, & video, & iframe': {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      },
      ...sx
    }}
  >
    {children}
  </Box>
);

function MediaPreviewCard({ media, mediaType }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const wavesurferRef = useRef(null);

  if (!media) return null;

  const onReady = (ws) => {
    wavesurferRef.current = ws;
  };

  const onPlayPause = () => {
    wavesurferRef.current && wavesurferRef.current.playPause();
  };

  const renderPreviewContent = () => {
    switch (mediaType) {
      case 'video':
        return (
          <PreviewWrapper>
            <video src={media.url} controls />
          </PreviewWrapper>
        );

      case 'audio':
        return (
          <PreviewWrapper sx={{ height: 'auto', p: 2, flexDirection: 'column' }}>
            <Box sx={{ width: '100%' }}>
              <WavesurferPlayer
                height={100}
                waveColor="#90caf9"
                progressColor="#1976d2"
                url={media.url} // This now receives the real blob URL
                onReady={onReady}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            </Box>
            <Box sx={{ textAlign: 'center', mt: 1 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={isPlaying ? <Pause /> : <PlayArrow />}
                onClick={onPlayPause}
              >
                {isPlaying ? 'Pause Waveform' : 'Play Waveform'}
              </Button>
            </Box>
          </PreviewWrapper>
        );

      case 'youtube':
        const youtubeEmbedUrl = media.id ? getYouTubeEmbedUrl(media.id) : null;
        return (
          <PreviewWrapper>
            {youtubeEmbedUrl ? (
              <iframe
                src={youtubeEmbedUrl}
                title={media.title || "YouTube Video"}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <OndemandVideo sx={{ fontSize: 64, color: 'error.main' }} />
                <Typography color="error">Invalid YouTube ID</Typography>
              </Box>
            )}
          </PreviewWrapper>
        );

      default:
        return (
          <PreviewWrapper>
            <Audiotrack sx={{ fontSize: 64, color: 'text.disabled' }} />
            <Typography variant="body2" color="text.disabled" sx={{ ml: 1 }}>File Preview Not Available</Typography>
          </PreviewWrapper>
        );
    }
  };

  return (
    <Box>
      {renderPreviewContent()}
      <Box sx={{ mt: 2 }}>
        <Typography variant="body1" fontWeight="medium">
          {media.title || media.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {mediaType === 'youtube' ? (
            `Source: YouTube | Duration: ${media.duration}`
          ) : (
            `Type: ${mediaType} | Size: ${(media.size / 1024 / 1024).toFixed(2)} MB`
          )}
        </Typography>
      </Box>
    </Box>
  );
}

export default MediaPreviewCard;

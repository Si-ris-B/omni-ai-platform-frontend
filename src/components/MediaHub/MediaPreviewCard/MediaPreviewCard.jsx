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
  Videocam,
  OndemandVideo
} from '@mui/icons-material';

/**
 * Extracts the YouTube ID from various URL formats.
 * @param {string} url
 * @returns {string | null}
 */
const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regExp);
  return (match && match[1].length === 11) ? match[1] : null;
};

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
      // Styling for nested media elements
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
    // Mocked URLs for demonstration, assuming the media object now includes a 'url' property for uploaded files.
    const mediaUrl = media.url ||
      (mediaType === 'audio' ? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' :
        mediaType === 'video' ? 'https://www.w3schools.com/html/mov_bbb.mp4' : null);

    switch (mediaType) {
      case 'video':
        return (
          <PreviewWrapper>
            <video src={mediaUrl} controls />
          </PreviewWrapper>
        );

      case 'audio':
        return (
          <PreviewWrapper sx={{ height: 'auto', p: 2, flexDirection: 'column' }}>
            <Box sx={{ width: '100%' }}>
              {/* Wavesurfer Player Integration */}
              <WavesurferPlayer
                height={100}
                waveColor="#90caf9" // Light Blue
                progressColor="#1976d2" // Primary Blue
                url={mediaUrl}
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
        // For YouTube, media.id is the video ID (set in handleAddToLibrary)
        const videoId = media.id;
        const youtubeEmbedUrl = videoId ? getYouTubeEmbedUrl(videoId) : null;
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

// Export MediaPreviewCard to be used in UploadTranscribeTab
export default MediaPreviewCard;

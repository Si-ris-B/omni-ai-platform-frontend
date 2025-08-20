// src/components/MediaHub/TranscriptTool/VideoPreviewCard.jsx
import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Visibility as VisibilityIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';

function VideoPreviewCard({ videoData }) {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', p: 2 }}>
        <Box
          component="img"
          src={videoData.thumbnail}
          alt="Video thumbnail"
          sx={{
            width: 120,
            height: 67.5,
            objectFit: 'cover',
            borderRadius: 1,
            mr: 2
          }}
        />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            {videoData.title}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
            <Chip
              icon={<ScheduleIcon />}
              label={videoData.duration}
              size="small"
              variant="outlined"
            />
            <Chip
              icon={<VisibilityIcon />}
              label={videoData.views}
              size="small"
              variant="outlined"
            />
            <Chip
              icon={<CalendarIcon />}
              label={videoData.date}
              size="small"
              variant="outlined"
            />
          </Box>
        </Box>
      </Box>
    </Card>
  );
}

export default VideoPreviewCard;

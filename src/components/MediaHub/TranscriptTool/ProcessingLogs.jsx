// src/components/MediaHub/TranscriptTool/ProcessingLogs.jsx
import React from 'react';
import {
  Box,
  Typography,
  Paper
} from '@mui/material';

function ProcessingLogs({ logs }) {
  return (
    <Box>
      {logs.length > 0 ? (
        <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto', p: 1 }}>
          {logs.map((log, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                py: 0.5,
                borderLeft: 3,
                borderColor: log.type === 'error' ? 'error.main' :
                  log.type === 'success' ? 'success.main' : 'info.main',
                pl: 1,
                mb: 0.5,
                bgcolor: log.type === 'error' ? 'error.light' :
                  log.type === 'success' ? 'success.light' : 'info.light'
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', mr: 1 }}>
                [{new Date().toLocaleTimeString()}]
              </Typography>
              <Typography variant="caption">
                {log.message}
              </Typography>
            </Box>
          ))}
        </Paper>
      ) : (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="text.secondary">
            Processing logs will appear here when you transcribe a video.
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default ProcessingLogs;

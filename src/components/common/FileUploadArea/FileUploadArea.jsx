// src/components/common/FileUploadArea/FileUploadArea.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';

/**
 * A simplified, stateless file dropzone.
 * Its only responsibility is to capture a file (via drag/drop or click)
 * and pass it to the parent component via the onFileSelect callback.
 * It no longer manages its own state or internal buttons.
 */
function FileUploadArea({ onFileSelect }) {
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]); // Immediately pass the first file up
      e.dataTransfer.clearData();
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]); // Immediately pass the first file up
    }
  };

  return (
    <Paper
      variant="outlined"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      sx={{
        p: 3,
        textAlign: 'center',
        border: '2px dashed',
        borderColor: 'grey.300',
        bgcolor: 'action.hover',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease-in-out',
        '&:hover': {
          bgcolor: 'action.selected',
          borderColor: 'primary.main',
        }
      }}
      onClick={() => document.getElementById('file-input-transcribe').click()}
    >
      <input
        type="file"
        id="file-input-transcribe"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        // Accept common audio and video formats
        accept="audio/*,video/*"
      />
      <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
      <Typography variant="body2" color="text.secondary">
        Drag & Drop a Media File or Click to Browse
      </Typography>
      <Typography variant="caption" color="text.secondary">
        (Processes one file at a time)
      </Typography>
    </Paper>
  );
}

export default FileUploadArea;
// src/components/common/FileUploadArea.jsx
import React from 'react';
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  IconButton,
  Paper
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Clear as ClearIcon,
  Upload as UploadIcon,
  CloudUpload as CloudUploadIcon
} from '@mui/icons-material';

function FileUploadArea({ filesToUpload, setFilesToUpload, isUploading, onUpload }) {
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setFilesToUpload(prev => [...prev, ...files]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setFilesToUpload(prev => [...prev, ...files]);
  };

  return (
    <Box>
      <Paper
        variant="outlined"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        sx={{
          p: 3,
          textAlign: 'center',
          border: '2px dashed',
          borderColor: 'grey.300',
          bgcolor: 'grey.50',
          mb: 2,
          cursor: 'pointer'
        }}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          type="file"
          id="file-input"
          multiple
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />
        <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
        <Typography variant="body2" color="text.secondary">
          Drag files here or click to browse
        </Typography>
      </Paper>

      {filesToUpload.length > 0 && (
        <Box>
          <Typography variant="body2" gutterBottom>
            {filesToUpload.length} file(s) ready to upload
          </Typography>
          <List dense sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
            {filesToUpload.map((file, index) => (
              <ListItem
                key={index}
                secondaryAction={
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => {
                      const newFiles = [...filesToUpload];
                      newFiles.splice(index, 1);
                      setFilesToUpload(newFiles);
                    }}
                    disabled={isUploading}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                }
              >
                <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                  {file.name}
                </Typography>
              </ListItem>
            ))}
          </List>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={() => setFilesToUpload([])}
              disabled={isUploading}
              fullWidth
            >
              Clear
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<UploadIcon />}
              onClick={onUpload}
              disabled={isUploading}
              fullWidth
            >
              Upload
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default FileUploadArea;

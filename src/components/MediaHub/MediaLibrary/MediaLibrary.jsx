// src/components/MediaHub/MediaLibrary/MediaLibrary.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Divider,
  Chip,
  CircularProgress
} from '@mui/material';
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';
import uploadService from '../../../services/uploadService';
import FileUploadArea from '../../common/FileUploadArea/FileUploadArea';
import MediaCard from '../../common/MediaCard/MediaCard';

function MediaLibrary({ showNotification }) {
  const [fileList, setFileList] = useState([]);
  const [filesToUpload, setFilesToUpload] = useState([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const response = await uploadService.getFiles();
      setFileList(response.data);
    } catch (error) {
      showNotification('error', 'Failed to fetch files.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await uploadService.deleteFile(id);
      setFileList((prevList) => prevList.filter((file) => file.id !== id));
      showNotification('success', 'File removed successfully.');
    } catch (error) {
      showNotification('error', 'Failed to remove file.');
    }
  };

  const handleUpload = async () => {
    if (filesToUpload.length === 0) {
      showNotification('error', 'No files selected for upload.');
      return;
    }

    setIsUploading(true);

    const uploadPromises = filesToUpload.map(file => {
      const formData = new FormData();
      formData.append('file', file);
      const lastModifiedISO = new Date(file.lastModified).toISOString();
      formData.append('modified_at', lastModifiedISO);
      return uploadService.uploadFiles(formData);
    });

    try {
      const results = await Promise.all(uploadPromises);
      const newlyUploadedFiles = results.flatMap(res => res.data);

      setFileList(prev => [...newlyUploadedFiles, ...prev]);
      setFilesToUpload([]);
      showNotification('success', `${newlyUploadedFiles.length} file(s) uploaded successfully!`);
    } catch (error) {
      console.error("Upload failed:", error.response?.data || error.message);
      showNotification('error', 'An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddYoutubeUrl = async () => {
    if (!youtubeUrl) {
      showNotification('error', 'Please enter a YouTube URL.');
      return;
    }
    try {
      const response = await uploadService.addYoutubeLink(youtubeUrl);
      setFileList(prevList => [response.data, ...prevList]);
      showNotification('success', 'YouTube video added.');
      setYoutubeUrl('');
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to add YouTube link.';
      showNotification('error', errorMsg);
    }
  };

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Typography variant="h6" gutterBottom>
            Your Media Library
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={2}>
              {fileList.length > 0 ? (
                fileList.map((file) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={file.id}>
                    <MediaCard file={file} onRemove={handleRemove} />
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center', py: 4 }}>
                      <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                      <Typography variant="body1" color="text.secondary">
                        Your media library is empty. Upload some files to get started.
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Card variant="outlined" sx={{ position: 'sticky', top: 80 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Add Media
              </Typography>

              <FileUploadArea
                filesToUpload={filesToUpload}
                setFilesToUpload={setFilesToUpload}
                isUploading={isUploading}
                onUpload={handleUpload}
              />

              <Divider sx={{ my: 2 }}>
                <Chip label="OR" size="small" />
              </Divider>

              <Typography variant="body2" gutterBottom>
                Add YouTube video by URL
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Paste YouTube URL"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                />
                <Button
                  variant="contained"
                  onClick={handleAddYoutubeUrl}
                  disabled={isUploading}
                >
                  Add
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default MediaLibrary;

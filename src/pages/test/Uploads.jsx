// src/pages/Uploads.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    List,
    ListItem,
    CircularProgress,
    IconButton,
    CardMedia,
    CardActions,
    Stack
} from '@mui/material';
import {
    Delete as DeleteIcon,
    Clear as ClearIcon,
    Upload as UploadIcon,
    Inbox as InboxIcon
} from '@mui/icons-material';
import { Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

import uploadService from './../../services/uploadService';
import FilePreview from './../../components/upload/FilePreview';
import { PageHeader } from './../../components/page-header/PageHeader'; // Adjust path as needed

const { Dragger } = Upload;

function Uploads() {
    const [fileList, setFileList] = useState([]);
    const [filesToUpload, setFilesToUpload] = useState([]);
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        const fetchFiles = async () => {
            setLoading(true);
            try {
                const response = await uploadService.getFiles();
                setFileList(response.data);
            } catch (error) {
                message.error('Failed to fetch files.');
            } finally {
                setLoading(false);
            }
        };
        fetchFiles();
    }, []);

    const handleRemove = async (id) => {
        try {
            await uploadService.deleteFile(id);
            setFileList((prevList) => prevList.filter((file) => file.id !== id));
            message.success('File removed successfully.');
        } catch (error) {
            message.error('Failed to remove file.');
        }
    };

    const draggerProps = {
        name: 'file',
        multiple: true,
        fileList: filesToUpload,
        beforeUpload: (file) => {
            setFilesToUpload(prev => [...prev, file]);
            return false;
        },
        onRemove: (file) => {
            setFilesToUpload(prev => prev.filter(f => f.uid !== file.uid));
        }
    };

    const handleUpload = async () => {
        if (filesToUpload.length === 0) {
            message.error('No files selected for upload.');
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
            message.success(`${newlyUploadedFiles.length} file(s) uploaded successfully!`);
        } catch (error) {
            console.error("Upload failed:", error.response?.data || error.message);
            message.error('An error occurred during upload. Check the console for details.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleAddYoutubeUrl = async () => {
        if (!youtubeUrl) {
            message.error('Please enter a YouTube URL.');
            return;
        }
        try {
            const response = await uploadService.addYoutubeLink(youtubeUrl);
            setFileList(prevList => [response.data, ...prevList]);
            message.success('YouTube video added.');
            setYoutubeUrl('');
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Failed to add YouTube link.';
            message.error(errorMsg);
        }
    };

    return (
      <Container maxWidth="lg">
          <PageHeader
            title="Media Library"
            breadcrumbs={['Uploads']}
          />

          <Grid container spacing={2}>
              <Grid item xs={12}>
                  <Card>
                      <CardContent>
                          <Typography variant="h6" gutterBottom>
                              Media Library
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                              Upload files or add YouTube links to your library.
                          </Typography>

                          <Dragger {...draggerProps}>
                              <p className="ant-upload-drag-icon">
                                  <InboxOutlined />
                              </p>
                              <p className="ant-upload-text" style={{ fontSize: '14px' }}>
                                  Click or drag files to add to the upload queue
                              </p>
                          </Dragger>

                          {filesToUpload.length > 0 && (
                            <Card variant="outlined" sx={{ mt: 2 }}>
                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                        {filesToUpload.length} file(s) ready to upload
                                    </Typography>
                                    <List dense>
                                        {filesToUpload.map((file, index) => (
                                          <ListItem
                                            key={index}
                                            sx={{ py: 0.5, px: 1 }}
                                            secondaryAction={
                                                <IconButton
                                                  edge="end"
                                                  size="small"
                                                  onClick={() => {
                                                      const newFiles = [...filesToUpload];
                                                      newFiles.splice(index, 1);
                                                      setFilesToUpload(newFiles);
                                                  }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            }
                                          >
                                              <Typography variant="body2" noWrap>
                                                  {file.name}
                                              </Typography>
                                          </ListItem>
                                        ))}
                                    </List>
                                </CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, p: 1.5 }}>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      startIcon={<ClearIcon />}
                                      onClick={() => setFilesToUpload([])}
                                      disabled={isUploading}
                                      sx={{ minWidth: 'auto', px: 1.5 }}
                                    >
                                        Clear
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      startIcon={<UploadIcon />}
                                      onClick={handleUpload}
                                      disabled={isUploading}
                                      sx={{ minWidth: 'auto', px: 1.5 }}
                                    >
                                        Upload
                                    </Button>
                                </Box>
                            </Card>
                          )}

                          <TextField
                            size="small"
                            fullWidth
                            placeholder="Paste a YouTube URL here"
                            value={youtubeUrl}
                            onChange={(e) => setYoutubeUrl(e.target.value)}
                            sx={{ mt: 2 }}
                            InputProps={{
                                endAdornment: (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    onClick={handleAddYoutubeUrl}
                                    sx={{
                                        minWidth: 'auto',
                                        // px: 1.5,
                                        height: 32
                                    }}
                                  >
                                      Add
                                  </Button>
                                ),
                                sx: { height: 36 }
                            }}
                          />
                      </CardContent>
                  </Card>
              </Grid>

              <Grid item xs={12}>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                      Library Content
                  </Typography>

                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress size={24} />
                    </Box>
                  ) : (
                    <>
                        {fileList.length > 0 ? (
                          <Grid container spacing={1.5}>
                              {fileList.map((file) => (
                                <Grid item xs={6} sm={4} md={3} lg={2} key={file.id}>
                                    <Card
                                      variant="outlined"
                                      sx={{
                                          height: '100%',
                                          display: 'flex',
                                          flexDirection: 'column'
                                      }}
                                    >
                                        <CardMedia sx={{ pt: '56.25%' }}>
                                            <FilePreview file={file} />
                                        </CardMedia>
                                        <CardContent sx={{
                                            flexGrow: 1,
                                            p: 1,
                                            pb: '0 !important',
                                            '&:last-child': { pb: 1 }
                                        }}>
                                            <Typography
                                              variant="body2"
                                              noWrap
                                              title={file.title}
                                              sx={{ mb: 0.5 }}
                                            >
                                                {file.title}
                                            </Typography>
                                            <Typography
                                              variant="caption"
                                              color="text.secondary"
                                              sx={{ textTransform: 'capitalize' }}
                                            >
                                                {file.file_type.toLowerCase()}
                                            </Typography>
                                        </CardContent>
                                        <CardActions sx={{ p: 1, pt: 0 }}>
                                            <Button
                                              size="small"
                                              color="error"
                                              startIcon={<DeleteIcon />}
                                              onClick={() => handleRemove(file.id)}
                                              sx={{
                                                  minWidth: 'auto',
                                                  px: 0.5,
                                                  '.MuiButton-startIcon': { mr: 0.5 }
                                              }}
                                            >
                                                Remove
                                            </Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                              ))}
                          </Grid>
                        ) : (
                          <Card variant="outlined">
                              <CardContent sx={{ p: 2 }}>
                                  <Typography variant="body2" align="center">
                                      Your media library is empty. Upload some files to get started.
                                  </Typography>
                              </CardContent>
                          </Card>
                        )}
                    </>
                  )}
              </Grid>
          </Grid>
      </Container>
    );
}

export default Uploads;

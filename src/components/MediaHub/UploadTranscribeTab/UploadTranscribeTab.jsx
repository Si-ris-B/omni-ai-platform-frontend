// src/components/MediaHub/UploadTranscribeTab/UploadTranscribeTab.jsx
import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  FormControlLabel,
  RadioGroup,
  Radio,
  Divider,
  Chip,
  Tabs,
  Tab,
  Paper,
  Alert,
  MenuItem,
  Autocomplete,
  IconButton
} from '@mui/material';
import {
  PlayArrow as PlayArrowIcon,
  Download as DownloadIcon,
  Translate as TranslateIcon,
  Info as InfoIcon,
  CloudUpload as CloudUploadIcon,
  Transcribe as TranscribeIcon,
  Close as CloseIcon,
  MusicNote as MusicNoteIcon,
  Videocam as VideocamIcon
} from '@mui/icons-material';
import uploadService from '../../../services/uploadService';
import youtubeService from '../../../services/youtubeService';
import FileUploadArea from '../../common/FileUploadArea/FileUploadArea';
import ProcessingLogs from '../TranscriptTool/ProcessingLogs';
import MediaPreviewCard from '../MediaPreviewCard/MediaPreviewCard';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`transcribe-tabpanel-${index}`}
      aria-labelledby={`transcribe-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

function UploadTranscribeTab({ showNotification, onUploadSuccess }) {
  // Upload states
  const [filesToUpload, setFilesToUpload] = useState([]);
  const [youtubeInput, setYoutubeInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Media preview states
  const [currentMedia, setCurrentMedia] = useState(null);
  const [mediaType, setMediaType] = useState(null); // 'youtube', 'audio', 'video'

  // Transcription states
  const [selectedModel, setSelectedModel] = useState("faster-whisper");
  const [selectedSize, setSelectedSize] = useState("large-v2");
  const [outputFormat, setOutputFormat] = useState("text");
  const [actionType, setActionType] = useState("transcribe"); // 'transcribe' or 'translate'
  const [targetLanguage, setTargetLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const modelOptions = {
    'faster-whisper': ['tiny', 'base', 'small', 'medium', 'large-v1', 'large-v2', 'large-v3'],
    'parakeet': ['small', 'medium', 'large'],
    'voxtrol': ['standard', 'enhanced', 'premium']
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' }
  ];

  // Upload functions
  const handleUpload = async () => {
    if (filesToUpload.length === 0) {
      showNotification('error', 'No files selected for upload.');
      return;
    }

    setIsUploading(true);

    try {
      // For demo purposes, we'll simulate the upload process
      const uploadedMedia = filesToUpload.map(file => {
        const type = file.type.includes('audio') ? 'audio' :
          file.type.includes('video') ? 'video' : 'other';

        return {
          id: Math.random().toString(36).substring(7),
          name: file.name,
          type: type,
          size: file.size,
          duration: type !== 'other' ? '03:45' : null, // Simulated duration
          uploadedAt: new Date().toISOString()
        };
      });

      // Set the first uploaded file as current media
      if (uploadedMedia.length > 0 && (uploadedMedia[0].type === 'audio' || uploadedMedia[0].type === 'video')) {
        setCurrentMedia(uploadedMedia[0]);
        setMediaType(uploadedMedia[0].type);
      }

      setFilesToUpload([]);
      showNotification('success', `${uploadedMedia.length} file(s) uploaded successfully!`);
      onUploadSuccess();
    } catch (error) {
      console.error("Upload failed:", error);
      showNotification('error', 'An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddToLibrary = async () => {
    if (!youtubeInput) {
      showNotification('error', 'Please enter a YouTube URL.');
      return;
    }

    try {
      // For demo purposes, we'll simulate the YouTube video data
      const youtubeId = youtubeInput.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);

      if (!youtubeId) {
        showNotification('error', 'Invalid YouTube URL');
        return;
      }

      const videoId = youtubeId[1];

      // Simulated YouTube video data
      const youtubeMedia = {
        id: videoId,
        title: "Sample YouTube Video",
        thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
        channel: "Sample Channel",
        duration: "10:30",
        views: "1.2M views",
        date: "2 weeks ago",
        type: 'youtube'
      };

      setCurrentMedia(youtubeMedia);
      setMediaType('youtube');
      setYoutubeInput('');
      showNotification('success', 'YouTube video added to library.');
      onUploadSuccess();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to add YouTube link.';
      showNotification('error', errorMsg);
    }
  };

  const handleTranscribe = async () => {
    if (!currentMedia) {
      setError("Please select media to process");
      return;
    }

    setError(null);
    setLoading(true);
    setLogs([]);
    setTranscript("");
    setActiveTab(1);

    try {
      setLogs(prev => [
        ...prev,
        { type: "info", message: "Starting transcription process" },
        { type: "info", message: `Model: ${selectedModel}-${selectedSize}` },
        { type: "info", message: `Output format: ${outputFormat}` },
        { type: "info", message: `Action: ${actionType === 'transcribe' ? 'Transcribe' : `Translate to ${targetLanguage}`}` },
        { type: "info", message: `Processing: ${currentMedia.title || currentMedia.name}` },
      ]);

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Generate dummy transcript based on media type
      let dummyTranscript = "";
      if (actionType === 'transcribe') {
        dummyTranscript = "This is a sample transcript generated from the media content. It demonstrates how the transcription system would work with different types of media inputs.\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam euismod, nisl eget aliquam ultricies, nunc nisl aliquet nunc, quis aliquam nisl nunc eu nisl.";
      } else {
        dummyTranscript = "Este es un ejemplo de transcripción traducida generada a partir del contenido multimedia. Demuestra cómo funcionaría el sistema de traducción con diferentes tipos de entradas multimedia.\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam euismod, nisl eget aliquam ultricies, nunc nisl aliquet nunc, quis aliquam nisl nunc eu nisl.";
      }

      if (outputFormat === 'srt') {
        dummyTranscript = "1\n00:00:00,000 --> 00:00:04,000\nThis is a sample transcript generated from the media content.\n\n2\n00:00:04,000 --> 00:00:08,000\nIt demonstrates how the transcription system would work.\n\n3\n00:00:08,000 --> 00:00:12,000\nLorem ipsum dolor sit amet, consectetur adipiscing elit.";
      }

      setLogs(prev => [
        ...prev,
        { type: "success", message: "Processing completed successfully" },
      ]);

      setTranscript(dummyTranscript);
      setActiveTab(0);
      showNotification('success', `${actionType === 'transcribe' ? 'Transcript' : 'Translation'} generated successfully`);
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to process media";
      setError(errorMessage);
      setLogs(prev => [
        ...prev,
        { type: "error", message: errorMessage },
      ]);
      showNotification('error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    let content = transcript;
    let actionText = actionType === 'transcribe' ? 'transcript' : 'translation';
    let filename = `${actionText}.txt`;

    if (outputFormat === "text") {
      filename = `${actionText}_${currentMedia?.title?.replace(/\s+/g, '_') || currentMedia?.name?.replace(/\s+/g, '_') || 'media'}.txt`;
    } else {
      filename = `${actionText}.srt`;
    }

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const clearCurrentMedia = () => {
    setCurrentMedia(null);
    setMediaType(null);
  };

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          {/* Upload Section */}
          <Card variant="outlined" sx={{ mb: 3 }}>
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
                Add YouTube Video
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Paste YouTube URL to add to library"
                  value={youtubeInput}
                  onChange={(e) => setYoutubeInput(e.target.value)}
                  error={!!error}
                  helperText={error}
                />
                <Button
                  variant="contained"
                  onClick={handleAddToLibrary}
                  disabled={isUploading || loading || !youtubeInput}
                >
                  Add to Library
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Media Preview Section */}
          {currentMedia && (
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6">
                    Media Preview
                  </Typography>
                  <IconButton size="small" onClick={clearCurrentMedia}>
                    <CloseIcon />
                  </IconButton>
                </Box>

                <MediaPreviewCard
                  media={currentMedia}
                  mediaType={mediaType}
                />

                {/* Transcription Action Button */}
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                  <Button
                    variant="contained"
                    onClick={handleTranscribe}
                    disabled={loading}
                    size="large"
                    startIcon={actionType === 'transcribe' ? <TranscribeIcon /> : <TranslateIcon />}
                    sx={{ minWidth: 200 }}
                  >
                    {actionType === 'transcribe' ? 'Transcribe Media' : 'Translate Media'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {transcript && (
            <Card variant="outlined">
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                  <Tab label={actionType === 'transcribe' ? "Transcript" : "Translation"} />
                  <Tab label="Processing Logs" />
                </Tabs>
              </Box>

              <TabPanel value={activeTab} index={0}>
                <>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <Button
                      variant="contained"
                      startIcon={<DownloadIcon />}
                      onClick={handleDownload}
                    >
                      Download {outputFormat === "text" ?
                      (actionType === 'transcribe' ? "Transcript" : "Translation") :
                      "Subtitles"}
                    </Button>
                  </Box>

                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 400, overflow: 'auto' }}>
                    {outputFormat === "srt" ? (
                      <pre style={{ margin: 0, fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>
                        {transcript}
                      </pre>
                    ) : (
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                        {transcript}
                      </Typography>
                    )}
                  </Paper>
                </>
              </TabPanel>

              <TabPanel value={activeTab} index={1}>
                <ProcessingLogs logs={logs} />
              </TabPanel>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} lg={4}>
          {/* Model Settings Card */}
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Processing Settings
              </Typography>

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Model Type</InputLabel>
                <Select
                  value={selectedModel}
                  label="Model Type"
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    setSelectedSize(modelOptions[e.target.value][0]);
                  }}
                  disabled={!currentMedia}
                >
                  <MenuItem value="faster-whisper">Faster Whisper</MenuItem>
                  <MenuItem value="parakeet">Parakeet</MenuItem>
                  <MenuItem value="voxtrol">Voxtrol</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Model Size</InputLabel>
                <Select
                  value={selectedSize}
                  label="Model Size"
                  onChange={(e) => setSelectedSize(e.target.value)}
                  disabled={!currentMedia}
                >
                  {modelOptions[selectedModel].map((size) => (
                    <MenuItem key={size} value={size}>
                      {size}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Output Format</InputLabel>
                <Select
                  value={outputFormat}
                  label="Output Format"
                  onChange={(e) => setOutputFormat(e.target.value)}
                  disabled={!currentMedia}
                >
                  <MenuItem value="text">Text</MenuItem>
                  <MenuItem value="srt">SRT Subtitles</MenuItem>
                </Select>
              </FormControl>

              <FormControl component="fieldset" sx={{ mb: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Action Type
                </Typography>
                <RadioGroup
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  row
                >
                  <FormControlLabel
                    value="transcribe"
                    control={<Radio />}
                    label="Transcribe"
                    disabled={!currentMedia}
                  />
                  <FormControlLabel
                    value="translate"
                    control={<Radio />}
                    label="Translate"
                    disabled={!currentMedia}
                  />
                </RadioGroup>
              </FormControl>

              {actionType === 'translate' && (
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <Autocomplete
                    options={languages}
                    getOptionLabel={(option) => option.name}
                    value={languages.find(lang => lang.name === targetLanguage) || null}
                    onChange={(event, newValue) => {
                      setTargetLanguage(newValue ? newValue.name : 'English');
                    }}
                    disabled={!currentMedia}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Target Language"
                        placeholder="Search languages..."
                      />
                    )}
                    isOptionEqualToValue={(option, value) => option.name === value.name}
                  />
                </FormControl>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Faster Whisper:</strong> Fast and accurate, best for most use cases
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Parakeet:</strong> Optimized for long-form content
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Voxtrol:</strong> Premium model for highest accuracy
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default UploadTranscribeTab;

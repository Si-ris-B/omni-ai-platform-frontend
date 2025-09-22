import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button, FormControl, InputLabel,
  Select, FormControlLabel, RadioGroup, Radio, Divider, Chip, Tabs, Tab, Paper,
  MenuItem, Autocomplete, IconButton, CircularProgress
} from '@mui/material';
import { Translate as TranslateIcon, Transcribe as TranscribeIcon, Close as CloseIcon } from '@mui/icons-material';

// Import services
import mediaProcessingService from '../../../services/mediaProcessingService';

// Import child components
import FileUploadArea from '../../common/FileUploadArea/FileUploadArea';
import ProcessingLogs from '../TranscriptTool/ProcessingLogs';
import MediaPreviewCard from '../MediaPreviewCard/MediaPreviewCard';
import TranscriptViewer from '../TranscriptTool/TranscriptViewer';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} id={`transcribe-tabpanel-${index}`} aria-labelledby={`transcribe-tab-${index}`} {...other}>
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

function UploadTranscribeTab({ showNotification }) {
  // --- STATE MANAGEMENT ---
  // Data for the UI preview card
  const [currentMediaPreview, setCurrentMediaPreview] = useState(null);
  // Data needed for the final API call to /stt/process
  const [mediaForProcessing, setMediaForProcessing] = useState(null);

  const [youtubeInput, setYoutubeInput] = useState('');
  const [isStaging, setIsStaging] = useState(false); // For the "Add" button loading state
  const [isProcessing, setIsProcessing] = useState(false); // For the "Start Transcription" button loading state

  // --- PRESERVED STATES FROM YOUR ORIGINAL COMPONENT ---
  const [selectedModel, setSelectedModel] = useState("faster-whisper");
  const [selectedSize, setSelectedSize] = useState("large-v2");
  const [outputFormat, setOutputFormat] = useState("text");
  const [actionType, setActionType] = useState("transcribe");
  const [targetLanguage, setTargetLanguage] = useState("English");
  const [error, setError] = useState(null);

  // Results states
  const [transcript, setTranscript] = useState("");
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  // --- STATIC DATA & STYLES ---
  const modelOptions = {
    'faster-whisper': ['tiny', 'base', 'small', 'medium', 'large-v1', 'large-v2', 'large-v3'],
    'parakeet': ['small', 'medium', 'large'],
    'voxtrol': ['standard', 'enhanced', 'premium']
  };

  const languages = [
    { code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' }, { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' }, { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' }, { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' }, { code: 'ko', name: 'Korean' },
    { code: 'ar', name: 'Arabic' }, { code: 'hi', name: 'Hindi' }
  ];

  const commonCardStyle = {
    display: 'flex', flexDirection: 'column', height: '100%',
    '& .MuiCardContent-root': { flexGrow: 1 }
  };

  // --- EFFECTS ---
  useEffect(() => {
    return () => {
      if (currentMediaPreview && currentMediaPreview.url && currentMediaPreview.url.startsWith('blob:')) {
        URL.revokeObjectURL(currentMediaPreview.url);
      }
    };
  }, [currentMediaPreview]);

  // --- HANDLER FUNCTIONS ---
  const clearCurrentMedia = () => {
    if (currentMediaPreview && currentMediaPreview.url && currentMediaPreview.url.startsWith('blob:')) {
      URL.revokeObjectURL(currentMediaPreview.url);
    }
    setCurrentMediaPreview(null);
    setMediaForProcessing(null);
    setTranscript("");
    setLogs([]);
    setError(null);
  };

  /**
   * STAGES a local file by preparing its data for preview and processing.
   * This step does NOT make an API call.
   */
  const handleFileSelect = (file) => {
    if (!file) return;
    clearCurrentMedia();
    const objectUrl = URL.createObjectURL(file);

    // Set data for the UI preview card
    setCurrentMediaPreview({
      name: file.name,
      type: file.type.includes('audio') ? 'audio' : 'video',
      url: objectUrl,
      size: file.size,
    });

    // Set data for the FINAL API call to /stt/process
    setMediaForProcessing({
      type: 'upload',
      fileObject: file,
    });

    showNotification('success', `${file.name} is ready for processing.`);
  };

  /**
   * STAGES a YouTube URL by calling the 'prepare' endpoint to get audio details for the preview.
   */
  const handleAddYoutube = async () => {
    if (!youtubeInput) { showNotification('error', 'Please enter a YouTube URL.'); return; }
    const youtubeIdMatch = youtubeInput.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (!youtubeIdMatch) { showNotification('error', 'Invalid YouTube URL'); return; }

    clearCurrentMedia();
    setIsStaging(true);
    showNotification('info', 'Preparing audio from YouTube...');

    try {
      const response = await mediaProcessingService.prepareYoutubeAudio(youtubeInput);
      const fileDetails = response.data;

      // Set data for the UI preview card (using server-side URL)
      setCurrentMediaPreview({
        name: fileDetails.original_filename,
        type: 'audio',
        url: fileDetails.file, // Server URL for the waveform
      });

      // Set data for the FINAL API call (using the original URL)
      setMediaForProcessing({
        type: 'youtube',
        url: youtubeInput,
      });

      showNotification('success', 'YouTube audio is ready for processing.');
    } catch (error) {
      showNotification('error', 'Failed to prepare audio from YouTube.');
    } finally {
      setIsStaging(false);
      setYoutubeInput('');
    }
  };

  /**
   * PROCESSES the staged media by calling the single '/stt/process' endpoint.
   */
  const handleStartProcessing = async () => {
    if (!mediaForProcessing) return;
    if (actionType === 'translate') {
      showNotification('info', 'Translation feature not yet connected to the backend.');
      return;
    }

    setIsProcessing(true);
    setLogs([{ type: "info", message: `Starting processing for ${currentMediaPreview.name}...` }]);
    setTranscript("");
    setError(null);
    setActiveTab(1);

    try {
      const formatForApi = outputFormat === 'text' ? 'txt' : 'srt';

      const response = await mediaProcessingService.processMedia(mediaForProcessing, formatForApi);

      setTranscript(response.data.content);
      setLogs(prev => [...prev, { type: "success", message: "Processing completed successfully." }]);
      setActiveTab(0);
      showNotification('success', 'Transcription complete!');
    } catch (err) {
      const errorMsg = err.response?.data?.error || "An unexpected error occurred.";
      setError(errorMsg);
      setLogs(prev => [...prev, { type: "error", message: errorMsg }]);
      showNotification('error', errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- RENDER ---
  return (
    <Box>
      <Grid container spacing={3}>
        {/* --- 1. Add Media Source --- */}
        <Grid item xs={12} lg={8}>
          <Card variant="outlined" sx={commonCardStyle}>
            <CardContent>
              <Typography variant="h6" gutterBottom>1. Add Media Source</Typography>
              <Box sx={{ opacity: isStaging ? 0.5 : 1, pointerEvents: isStaging ? 'none' : 'auto' }}>
                <FileUploadArea onFileSelect={handleFileSelect} />
                <Divider sx={{ my: 2 }}><Chip label="OR" size="small" /></Divider>
                <Typography variant="body2" gutterBottom>Add from YouTube</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField size="small" fullWidth
                             placeholder="Paste YouTube URL..." value={youtubeInput}
                             onChange={(e) => setYoutubeInput(e.target.value)}
                             onKeyPress={(e) => e.key === 'Enter' && handleAddYoutube()}
                             disabled={isStaging}
                  />
                  <Button variant="contained" onClick={handleAddYoutube} disabled={isStaging || !youtubeInput}>
                    Add
                  </Button>
                </Box>
              </Box>
              {isStaging && <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 2 }}><CircularProgress /><Typography sx={{ml: 2}}>Preparing preview...</Typography></Box>}
            </CardContent>
          </Card>
        </Grid>

        {/* --- 2. Configure Settings --- */}
        <Grid item xs={12} lg={4}>
          <Card variant="outlined" sx={commonCardStyle}>
            <CardContent>
              <Typography variant="h6" gutterBottom>2. Configure Settings</Typography>
              <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!currentMediaPreview || isProcessing}>
                <InputLabel>Model</InputLabel>
                <Select
                  value={selectedModel} label="Model"
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    setSelectedSize(modelOptions[e.target.value][0]);
                  }}
                >
                  <MenuItem value="faster-whisper">Faster Whisper</MenuItem>
                  <MenuItem value="parakeet">Parakeet</MenuItem>
                  <MenuItem value="voxtrol">Voxtrol</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!currentMediaPreview || isProcessing}>
                <InputLabel>Model Size</InputLabel>
                <Select value={selectedSize} label="Model Size" onChange={(e) => setSelectedSize(e.target.value)}>
                  {modelOptions[selectedModel].map((size) => (
                    <MenuItem key={size} value={size}>{size}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!currentMediaPreview || isProcessing}>
                <InputLabel>Output Format</InputLabel>
                <Select value={outputFormat} label="Output Format" onChange={(e) => setOutputFormat(e.target.value)}>
                  <MenuItem value="text">Text / TXT</MenuItem>
                  <MenuItem value="srt">Subtitles / SRT</MenuItem>
                </Select>
              </FormControl>
              <FormControl component="fieldset" sx={{ mb: 2 }} disabled={!currentMediaPreview || isProcessing}>
                <RadioGroup value={actionType} onChange={(e) => setActionType(e.target.value)} row>
                  <FormControlLabel value="transcribe" control={<Radio size="small" />} label="Transcribe" />
                  <FormControlLabel value="translate" control={<Radio size="small" />} label="Translate" />
                </RadioGroup>
              </FormControl>
              {actionType === 'translate' && (
                <Autocomplete
                  options={languages} getOptionLabel={(option) => option.name}
                  value={languages.find(lang => lang.name === targetLanguage) || null}
                  onChange={(event, newValue) => setTargetLanguage(newValue ? newValue.name : 'English')}
                  disabled={!currentMediaPreview || isProcessing}
                  renderInput={(params) => <TextField {...params} label="Target Language" size="small" />}
                  isOptionEqualToValue={(option, value) => option.name === value.name}
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* --- 3. Process Media (Appears only after media is staged) --- */}
        {currentMediaPreview && (
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">3. Process Media</Typography>
                  <IconButton size="small" onClick={clearCurrentMedia} title="Clear media"><CloseIcon /></IconButton>
                </Box>
                <MediaPreviewCard media={currentMediaPreview} mediaType={currentMediaPreview.type} />
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                  <Button
                    variant="contained" onClick={handleStartProcessing}
                    disabled={isProcessing || isStaging} size="large"
                    startIcon={isProcessing ? <CircularProgress size={24} color="inherit" /> : actionType === 'transcribe' ? <TranscribeIcon /> : <TranslateIcon />}
                    sx={{ minWidth: 240, height: 50, fontSize: '1.1rem' }}
                  >
                    {isProcessing ? 'Processing...' : `Start ${actionType === 'transcribe' ? 'Transcription' : 'Translation'}`}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* --- 4. Results --- */}
        {(transcript || logs.length > 0) && (
          <Grid item xs={12}>
            <Paper variant="outlined">
              <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} centered>
                <Tab label="Result Viewer" id="result-tab-0" />
                <Tab label="Processing Logs" id="result-tab-1" />
              </Tabs>
              <TabPanel value={activeTab} index={0}>
                {transcript ?
                  <TranscriptViewer transcript={transcript} outputFormat={outputFormat} actionType={actionType} fileName={currentMediaPreview?.name || 'media'} /> :
                  <Typography sx={{p:2, color: 'text.secondary'}}>{isProcessing ? "Processing, please wait..." : "No results yet."}</Typography>
                }
              </TabPanel>
              <TabPanel value={activeTab} index={1}>
                <ProcessingLogs logs={logs} />
              </TabPanel>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default UploadTranscribeTab;
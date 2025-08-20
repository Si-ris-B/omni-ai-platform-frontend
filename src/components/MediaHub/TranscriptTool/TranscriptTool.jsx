// src/components/MediaHub/TranscriptTool/TranscriptTool.jsx
import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Divider,
  Alert,
  LinearProgress,
  Paper
} from '@mui/material';
import {
  PlayArrow as PlayArrowIcon,
  Download as DownloadIcon,
  Translate as TranslateIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import youtubeService from '../../../services/youtubeService';
import VideoPreviewCard from './VideoPreviewCard';
import ProcessingLogs from './ProcessingLogs';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`transcript-tabpanel-${index}`}
      aria-labelledby={`transcript-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

function TranscriptTool({ showNotification }) {
  const [url, setUrl] = useState("");
  const [selectedLang, setSelectedLang] = useState("English (Original)");
  const [selectedFormat, setSelectedFormat] = useState("text");
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [videoData, setVideoData] = useState(null);
  const [langAnchor, setLangAnchor] = useState(null);

  const languages = [
    "English (Original)",
    "Spanish",
    "French",
    "German",
    "Japanese",
    "Chinese",
    "Portuguese"
  ];

  const handleProcess = async () => {
    if (!url.trim()) {
      setError("Please enter a valid YouTube URL");
      return;
    }

    setError(null);
    setLoading(true);
    setLogs([
      { type: "info", message: "Initializing Transcript Tool v2.1.5" },
      { type: "info", message: `Analyzing video URL: ${url}` },
    ]);
    setActiveTab(1); // Switch to logs tab during processing

    try {
      const response = await youtubeService.getVideoInfo(url);
      setVideoData(response.data);

      setLogs(prev => [
        ...prev,
        { type: "success", message: "Connected to YouTube API successfully" },
        { type: "success", message: "Video metadata extracted successfully" },
      ]);
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to process video";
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

  const handleTranscribe = async () => {
    if (!url.trim()) {
      setError("Please enter a valid YouTube URL");
      return;
    }

    setError(null);
    setLoading(true);
    setLogs([]);
    setTranscript("");
    setActiveTab(1); // Switch to logs tab during processing

    try {
      setLogs(prev => [
        ...prev,
        { type: "info", message: "Initializing Transcript Tool v2.1.5" },
        { type: "success", message: "Connected to YouTube API successfully" },
        { type: "info", message: `Analyzing video: ${videoData?.title || url}` },
        { type: "success", message: "Video metadata extracted successfully" },
        { type: "info", message: "Checking for existing English subtitles..." },
      ]);

      const response = await youtubeService.transcribeVideo(url, selectedFormat);

      setLogs(prev => [
        ...prev,
        { type: "success", message: "Processing completed successfully" },
      ]);

      setTranscript(response.data.transcript);
      setActiveTab(0);
      showNotification('success', 'Transcript generated successfully');
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to transcribe video";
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
    let filename = "transcript.txt";

    if (selectedFormat === "text") {
      filename = `transcript_${videoData?.title?.replace(/\s+/g, '_') || 'video'}.txt`;
    } else {
      filename = "subtitles.srt";
    }

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                YouTube Transcript Extraction
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste YouTube video URL here..."
                  error={!!error}
                  helperText={error}
                />
                <Button
                  variant="contained"
                  onClick={handleProcess}
                  disabled={loading}
                  startIcon={<PlayArrowIcon />}
                >
                  Process
                </Button>
              </Box>

              {videoData && (
                <>
                  <VideoPreviewCard videoData={videoData} />

                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" gutterBottom>
                        Language
                      </Typography>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={(e) => setLangAnchor(e.currentTarget)}
                        sx={{ justifyContent: 'space-between' }}
                      >
                        {selectedLang}
                        <span>▼</span>
                      </Button>
                      <Menu
                        anchorEl={langAnchor}
                        open={Boolean(langAnchor)}
                        onClose={() => setLangAnchor(null)}
                      >
                        {languages.map((lang) => (
                          <MenuItem
                            key={lang}
                            onClick={() => {
                              setSelectedLang(lang);
                              setLangAnchor(null);
                            }}
                          >
                            {lang}
                          </MenuItem>
                        ))}
                      </Menu>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" gutterBottom>
                        Output Format
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          variant={selectedFormat === "text" ? "contained" : "outlined"}
                          fullWidth
                          onClick={() => setSelectedFormat("text")}
                        >
                          Text
                        </Button>
                        <Button
                          variant={selectedFormat === "srt" ? "contained" : "outlined"}
                          fullWidth
                          onClick={() => setSelectedFormat("srt")}
                        >
                          SRT
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>

                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={handleTranscribe}
                      disabled={loading}
                      fullWidth
                    >
                      Transcribe Video
                    </Button>
                    <Button
                      variant="outlined"
                      disabled={!transcript || loading}
                      fullWidth
                      startIcon={<TranslateIcon />}
                    >
                      Translate
                    </Button>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>

          {videoData && (
            <Card variant="outlined" sx={{ mt: 2 }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
                  <Tab label="Transcript" />
                  <Tab label="Processing Logs" />
                </Tabs>
              </Box>

              <TabPanel value={activeTab} index={0}>
                {transcript ? (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={handleDownload}
                      >
                        Download {selectedFormat === "text" ? "Transcript" : "Subtitles"}
                      </Button>
                    </Box>

                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', maxHeight: 400, overflow: 'auto' }}>
                      {selectedFormat === "srt" ? (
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
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <InfoIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography variant="body1" color="text.secondary">
                      No transcript available. Click "Transcribe Video" to generate one.
                    </Typography>
                  </Box>
                )}
              </TabPanel>

              <TabPanel value={activeTab} index={1}>
                <ProcessingLogs logs={logs} />
              </TabPanel>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                How It Works
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                YouTube Transcript Pro extracts captions from YouTube videos and converts them into downloadable formats.
              </Typography>

              <Box sx={{ '& > *:not(:last-child)': { mb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                    1
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      Paste YouTube URL
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Copy and paste the URL of any YouTube video
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                    2
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      Process Video
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Our system will analyze the video and extract available captions
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Box sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                    3
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      Download Transcript
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Choose your preferred format and download the transcript
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default TranscriptTool;

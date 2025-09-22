import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Tabs,
  Tab,
  IconButton,
  Paper,
  CircularProgress
} from '@mui/material';
import {
  Download as DownloadIcon,
  Close as CloseIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import RichTextEditor from '../../common/ckeditor/RichTextEditor.jsx';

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

function TranscriptViewer({
                            transcript,
                            outputFormat,
                            actionType,
                            onDownload,
                            onClose,
                            onSaveToDb,
                            fileName = "transcript"
                          }) {
  const [activeTab, setActiveTab] = useState(0);
  const [editorContent, setEditorContent] = useState(transcript);
  const [isSaving, setIsSaving] = useState(false);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleEditorChange = (content) => {
    setEditorContent(content);
  };

  const handleDownload = () => {
    onDownload(editorContent, outputFormat, actionType, fileName);
  };

  const handleSaveToDb = async () => {
    if (!onSaveToDb) return;

    setIsSaving(true);
    try {
      await onSaveToDb(editorContent, outputFormat, actionType, fileName);
    } catch (error) {
      console.error('Error saving to DB:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card variant="outlined" sx={{ mt: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6">
            {actionType === 'transcribe' ? 'Transcript' : 'Translation'}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label={actionType === 'transcribe' ? "Transcript" : "Translation"} />
            <Tab label="Raw Text" />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 2 }}>
            {onSaveToDb && (
              <Button
                variant="outlined"
                startIcon={isSaving ? <CircularProgress size={16} /> : <SaveIcon />}
                onClick={handleSaveToDb}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save to DB'}
              </Button>
            )}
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

          <RichTextEditor
            initialContent={transcript}
            onContentChange={handleEditorChange}
            showExportButtons={false}
            height="400px"
            width="100%"
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 2 }}>
            {onSaveToDb && (
              <Button
                variant="outlined"
                startIcon={isSaving ? <CircularProgress size={16} /> : <SaveIcon />}
                onClick={handleSaveToDb}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save to DB'}
              </Button>
            )}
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
              <pre style={{ margin: 0, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                {transcript}
              </pre>
            ) : (
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                {transcript}
              </Typography>
            )}
          </Paper>
        </TabPanel>
      </CardContent>
    </Card>
  );
}

export default TranscriptViewer;

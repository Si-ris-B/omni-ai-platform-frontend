import React, { useState } from 'react';
import {
  Box,
  Container,
  Tabs,
  Tab,
  Paper,
  Typography,
  Alert
} from '@mui/material';
import MediaLibrary from '../../components/MediaHub/MediaLibrary/MediaLibrary';
import UploadTranscribeTab from '../../components/MediaHub/UploadTranscribeTab/UploadTranscribeTab';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`media-hub-tabpanel-${index}`}
      aria-labelledby={`media-hub-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2, px: 1 }}>{children}</Box>}
    </div>
  );
}

function MediaHub() {
  const [activeTab, setActiveTab] = useState(0);
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [refreshLibrary, setRefreshLibrary] = useState(false);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    if (newValue === 1) {
      setRefreshLibrary(prev => !prev);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 5000);
  };

  return (
    <Container maxWidth={false} sx={{ py: 1, px: 2 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Media Hub
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Upload media, manage your library, and extract transcripts from YouTube videos
      </Typography>

      {notification.message && (
        <Alert severity={notification.type} sx={{ mb: 2 }}>
          {notification.message}
        </Alert>
      )}

      <Paper variant="outlined" sx={{
        width: '100%',
        borderWidth: '2px',
        maxWidth: 2000,
        margin: '0 auto',
        p: 1 // Added padding to the main Paper component
      }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 1}}> {/* Added horizontal padding */}
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="media hub tabs">
            <Tab label="Upload & Transcribe" />
            <Tab label="Media Library" />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <UploadTranscribeTab
            showNotification={showNotification}
            onUploadSuccess={() => setRefreshLibrary(prev => !prev)}
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <MediaLibrary
            showNotification={showNotification}
            refreshTrigger={refreshLibrary}
          />
        </TabPanel>
      </Paper>
    </Container>
  );
}

export default MediaHub;

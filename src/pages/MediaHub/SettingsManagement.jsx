import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Avatar,
  Chip,
  Grid,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  Divider,
  TextField,
  Slider,
  FormControlLabel,
  Button,
  IconButton,
  Tooltip,
  styled,
  Paper
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  PowerSettingsNew as PowerSettingsNewIcon,
  Storage as StorageIcon,
  Settings as SettingsIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
  Computer as ComputerIcon,
  Security as SecurityIcon,
  NetworkCheck as NetworkIcon
} from '@mui/icons-material';

// Styled components
const StatisticCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.default,
  variant: 'outlined',
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginBottom: theme.spacing(2),
  color: theme.palette.primary.main,
  '& svg': {
    marginRight: theme.spacing(1)
  }
}));

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

// Reusable Server Card Component
const ServerCard = ({ server, onToggle, loading = false, error = false }) => {
  const isRunning = server.status === 'running';
  const isFound = server.status !== 'not_found';
  const tagColor = isRunning ? 'success' : (isFound ? 'default' : 'error');

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Grid container alignItems="center" spacing={2}>
          <Grid item>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: isRunning ? 'success.main' : 'grey.400'
              }}
            >
              <StorageIcon fontSize="large" />
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>
              {server.container_name || server.name}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {server.description || 'Service Container'}
            </Typography>
          </Grid>
          <Grid item>
            <Switch
              checked={isRunning}
              onChange={(e) => onToggle(server.id, e.target.checked)}
              disabled={!isFound || loading}
              color="primary"
              icon={<PowerSettingsNewIcon />}
              checkedIcon={<CheckCircleIcon />}
            />
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Error communicating with server
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={4}>
            <StatisticCard elevation={0}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Status
              </Typography>
              <Chip
                label={server.status.replace('_', ' ').toUpperCase()}
                color={tagColor}
                size="small"
              />
            </StatisticCard>
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatisticCard elevation={0}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Container ID
              </Typography>
              <Typography variant="body1" noWrap>
                {server.container_id || 'N/A'}
              </Typography>
            </StatisticCard>
          </Grid>
          <Grid item xs={12} sm={4}>
            <StatisticCard elevation={0}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Image
              </Typography>
              <Typography variant="body1" noWrap>
                {server.image?.split('@')[0] || 'N/A'}
              </Typography>
            </StatisticCard>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// Whisper Model Info Component
const WhisperModelInfo = () => {
  const [modelInfo, setModelInfo] = useState(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);

  useEffect(() => {
    // Mock data initialization
    const mockData = {
      model_size_or_path: "distil-large-v3",
      device: "auto",
      device_index: [0, 1, 2],
      compute_type: "float16",
      cpu_threads: 12,
      num_workers: 6,
    };
    setModelInfo(mockData);
  }, []);

  const handleToggleLoad = (event) => {
    setIsModelLoaded(event.target.checked);
    console.log(event.target.checked ? "Loading model..." : "Unloading model...");
  };

  if (!modelInfo) {
    return (
      <Box sx={{ textAlign: 'center', p: 3 }}>
        <LinearProgress />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Loading model information...
        </Typography>
      </Box>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
          <SectionTitle variant="h6">
            <SettingsIcon />
            Whisper Model Configuration
          </SectionTitle>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Chip
              icon={isModelLoaded ? <CheckCircleIcon /> : <PowerSettingsNewIcon />}
              label={isModelLoaded ? 'Loaded' : 'Unloaded'}
              color={isModelLoaded ? 'success' : 'error'}
              sx={{ mr: 1 }}
            />
            <Switch
              checked={isModelLoaded}
              onChange={handleToggleLoad}
              color="primary"
            />
          </Box>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Model"
              value={modelInfo.model_size_or_path}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Device"
              value={modelInfo.device}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="GPU IDs"
              value={modelInfo.device_index.join(', ')}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Precision"
              value={modelInfo.compute_type}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="CPU Threads"
              value={modelInfo.cpu_threads}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Workers"
              value={modelInfo.num_workers}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              size="small"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// Advanced Settings Component
const AdvancedSettings = () => {
  const [settings, setSettings] = useState({
    autoRestart: true,
    maxMemory: 4096,
    logLevel: 'info',
    timeout: 30,
    enableMonitoring: true,
    maxConnections: 100,
    sslEnabled: false,
    cacheSize: 512
  });

  const handleSettingChange = (name, value) => {
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    console.log("Settings saved:", settings);
    // Here you would typically send the settings to your backend
  };

  return (
    <Box>
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <SectionTitle variant="h6">
            <ComputerIcon />
            System Settings
          </SectionTitle>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.autoRestart}
                    onChange={(e) => handleSettingChange('autoRestart', e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    Auto-restart on failure
                    <Tooltip title="Automatically restart the server if it crashes">
                      <InfoIcon sx={{ fontSize: 16, ml: 1 }} />
                    </Tooltip>
                  </Box>
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Typography gutterBottom>
                Maximum Memory (MB): {settings.maxMemory}
              </Typography>
              <Slider
                value={settings.maxMemory}
                onChange={(e, value) => handleSettingChange('maxMemory', value)}
                valueLabelDisplay="auto"
                step={256}
                marks
                min={512}
                max={8192}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Log Level"
                value={settings.logLevel}
                onChange={(e) => handleSettingChange('logLevel', e.target.value)}
                variant="outlined"
                SelectProps={{
                  native: true,
                }}
              >
                {['debug', 'info', 'warning', 'error', 'critical'].map(option => (
                  <option key={option} value={option}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </option>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Timeout (seconds)"
                type="number"
                value={settings.timeout}
                onChange={(e) => handleSettingChange('timeout', parseInt(e.target.value))}
                variant="outlined"
                inputProps={{
                  min: 5,
                  max: 300
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.enableMonitoring}
                    onChange={(e) => handleSettingChange('enableMonitoring', e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    Enable Detailed Monitoring
                    <Tooltip title="Collect additional performance metrics">
                      <InfoIcon sx={{ fontSize: 16, ml: 1 }} />
                    </Tooltip>
                  </Box>
                }
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <SectionTitle variant="h6">
            <NetworkIcon />
            Network Settings
          </SectionTitle>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.sslEnabled}
                    onChange={(e) => handleSettingChange('sslEnabled', e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    Enable SSL Encryption
                    <Tooltip title="Secure connections with SSL/TLS encryption">
                      <InfoIcon sx={{ fontSize: 16, ml: 1 }} />
                    </Tooltip>
                  </Box>
                }
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Maximum Connections"
                type="number"
                value={settings.maxConnections}
                onChange={(e) => handleSettingChange('maxConnections', parseInt(e.target.value))}
                variant="outlined"
                inputProps={{
                  min: 1,
                  max: 1000
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Cache Size (MB)"
                type="number"
                value={settings.cacheSize}
                onChange={(e) => handleSettingChange('cacheSize', parseInt(e.target.value))}
                variant="outlined"
                inputProps={{
                  min: 0,
                  max: 2048
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ textAlign: 'right' }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          size="large"
        >
          Save All Settings
        </Button>
      </Box>
    </Box>
  );
};

// Main Settings Management Component
const SettingsManagement = () => {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [streamError, setStreamError] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Mock data for servers
  useEffect(() => {
    const mockServers = [
      {
        id: 'stt-service',
        name: 'STT_SERVICE',
        container_name: 'stt-service-container',
        status: 'running',
        container_id: 'a1b2c3d4e5f6',
        image: 'stt-service:latest@sha256:abc123',
        description: 'Speech-to-Text Service Container'
      },
      {
        id: 'llm-service',
        name: 'LLM_SERVICE',
        container_name: 'llm-service-container',
        status: 'stopped',
        container_id: 'f6e5d4c3b2a1',
        image: 'llm-service:latest@sha256:def456',
        description: 'Large Language Model Service Container'
      },
      {
        id: 'api-gateway',
        name: 'API_GATEWAY',
        container_name: 'api-gateway-container',
        status: 'not_found',
        container_id: null,
        image: null,
        description: 'API Gateway Service Container'
      }
    ];

    // Simulate loading delay
    const timer = setTimeout(() => {
      setServers(mockServers);
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleToggle = (serverId, checked) => {
    console.log(`Toggling server ${serverId} to ${checked ? 'on' : 'off'}`);
    // In a real application, you would make an API call here

    // Update local state for demonstration
    setServers(prev => prev.map(server =>
      server.id === serverId
        ? { ...server, status: checked ? 'running' : 'stopped' }
        : server
    ));
  };

  const handleRefresh = () => {
    setLoading(true);
    // Simulate refresh
    setTimeout(() => setLoading(false), 1000);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', p: 6 }}>
        <LinearProgress />
        <Typography variant="body2" sx={{ mt: 2 }}>
          Loading server status...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Settings Management
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </Box>

      <Typography variant="body1" color="textSecondary" paragraph>
        Monitor and control your service containers and system configurations.
      </Typography>

      {streamError && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small">
              RETRY
            </Button>
          }
        >
          Real-time updates disconnected. Data may be stale.
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Server Management" />
          <Tab label="Advanced Settings" />
        </Tabs>
      </Box>

      <TabPanel value={activeTab} index={0}>
        <Box>
          {servers.map(server => (
            <ServerCard
              key={server.id}
              server={server}
              onToggle={handleToggle}
            />
          ))}

          <Box sx={{ mt: 3 }}>
            <WhisperModelInfo />
          </Box>
        </Box>
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <AdvancedSettings />
      </TabPanel>
    </Box>
  );
};

export default SettingsManagement;

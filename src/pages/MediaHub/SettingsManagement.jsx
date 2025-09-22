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
  Paper,
  Stack,
  alpha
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
  NetworkCheck as NetworkIcon,
  Link as LinkIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon
} from '@mui/icons-material';
import containerService from '../../services/containerService.js';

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

// Sophisticated Toggle Button Component
const ServiceToggleButton = styled(Button)(({ theme, active }) => ({
  borderRadius: 20,
  padding: '6px 16px',
  minWidth: 120,
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s ease',
  border: `2px solid ${active ? theme.palette.success.main : theme.palette.grey[400]}`,
  backgroundColor: active ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.grey[400], 0.1),
  color: active ? theme.palette.success.dark : theme.palette.grey[700],
  '&:hover': {
    backgroundColor: active ? alpha(theme.palette.success.main, 0.2) : alpha(theme.palette.grey[400], 0.2),
    borderColor: active ? theme.palette.success.dark : theme.palette.grey[600],
  },
  '& .MuiButton-startIcon': {
    transition: 'transform 0.3s ease',
    transform: active ? 'rotate(360deg)' : 'rotate(0deg)',
  },
  '&.Mui-disabled': {
    border: `2px solid ${theme.palette.grey[300]}`,
    backgroundColor: alpha(theme.palette.grey[300], 0.1),
    color: theme.palette.grey[500],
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

// Improved Server Card Component with sophisticated toggle
const ServerCard = ({ server, onToggle, loading = false, error = false }) => {
  const isRunning = server.status === 'running';
  const isFound = server.status !== 'not_found';
  const canToggle = isFound && !loading; // Allow toggling when service is found and not loading

  const handleToggle = () => {
    onToggle(server.container_name, !isRunning);
  };

  return (
    <Card variant="outlined" sx={{ mb: 3, boxShadow: 3, borderRadius: 2 }}>
      <CardContent>
        {/* Header Section */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: isRunning ? 'success.light' : 'grey.300',
                mr: 2
              }}
            >
              <StorageIcon sx={{ color: isRunning ? 'success.dark' : 'grey.600' }} />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                {server.display_name || server.machine_name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {server.description || 'Service Container'}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <Chip
              label={server.status.replace('_', ' ').toUpperCase()}
              color={isRunning ? 'success' : (isFound ? 'default' : 'error')}
              size="small"
              sx={{ mb: 1 }}
            />
            <ServiceToggleButton
              active={isRunning ? 1 : 0}
              onClick={handleToggle}
              disabled={!canToggle}
              startIcon={isRunning ? <StopIcon /> : <PlayIcon />}
              variant="outlined"
            >
              {isRunning ? 'Stop' : 'Start'}
            </ServiceToggleButton>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error communicating with server
          </Alert>
        )}

        {/* Main Content Grid */}
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <StatisticCard elevation={0} sx={{ height: '100%' }}>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ fontWeight: 500 }}>
                Service Details
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 100 }}>
                    Machine Name:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {server.machine_name}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 100 }}>
                    Container:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {server.container_name}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 100 }}>
                    Container ID:
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {server.container_id ? `${server.container_id.substring(0, 12)}...` : 'N/A'}
                  </Typography>
                </Box>
              </Stack>
            </StatisticCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <StatisticCard elevation={0} sx={{ height: '100%' }}>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ fontWeight: 500 }}>
                Service Information
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 80 }}>
                    URL:
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LinkIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {server.service_url || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 80 }}>
                    Type:
                  </Typography>
                  <Chip
                    label={server.service_type?.toUpperCase() || 'N/A'}
                    size="small"
                    variant="outlined"
                    sx={{ height: 20 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ minWidth: 80 }}>
                    Default:
                  </Typography>
                  <Chip
                    label={server.is_default ? 'YES' : 'NO'}
                    size="small"
                    color={server.is_default ? 'success' : 'default'}
                    sx={{ height: 20 }}
                  />
                </Box>
              </Stack>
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
    <Card variant="outlined" sx={{ boxShadow: 2, borderRadius: 2 }}>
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
      <Card variant="outlined" sx={{ mb: 3, boxShadow: 2, borderRadius: 2 }}>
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

      <Card variant="outlined" sx={{ mb: 3, boxShadow: 2, borderRadius: 2 }}>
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
  const [sseConnections, setSseConnections] = useState({});

  // Fetch STT services from API
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await containerService.getExternalServices('stt');
        const services = response.data;

        // Initialize servers with default status
        const initialServers = services.map(service => ({
          ...service,
          status: 'unknown',
          container_id: null,
          image: null
        }));

        setServers(initialServers);

        // Fetch status for each service
        services.forEach(service => {
          fetchServiceStatus(service.container_name);
          setupStatusStream(service.container_name);
        });
      } catch (error) {
        console.error('Error fetching services:', error);
        setLoading(false);
      }
    };

    fetchServices();

    // Cleanup SSE connections on unmount
    return () => {
      Object.values(sseConnections).forEach(eventSource => {
        if (eventSource && typeof eventSource.close === 'function') {
          eventSource.close();
        }
      });
    };
  }, []);

  const fetchServiceStatus = async (containerName) => {
    try {
      // Use container_name for the API call
      const response = await containerService.getContainerStatus(containerName);
      const statusData = response.data;

      setServers(prevServers =>
        prevServers.map(server =>
          server.container_name === containerName
            ? { ...server, ...statusData }
            : server
        )
      );
    } catch (error) {
      console.error(`Error fetching status for ${containerName}:`, error);
      setServers(prevServers =>
        prevServers.map(server =>
          server.container_name === containerName
            ? { ...server, status: 'error' }
            : server
        )
      );
    } finally {
      if (servers.length > 0) {
        setLoading(false);
      }
    }
  };

  const setupStatusStream = (containerName) => {
    try {
      const eventSource = containerService.getStatusStream(containerName);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setServers(prevServers =>
            prevServers.map(server =>
              server.container_name === containerName
                ? { ...server, ...data }
                : server
            )
          );
        } catch (parseError) {
          console.error('Error parsing SSE ', parseError);
        }
      };

      eventSource.onerror = (error) => {
        console.error(`SSE error for ${containerName}:`, error);
        setStreamError(true);
      };

      // Store the event source reference
      setSseConnections(prev => ({
        ...prev,
        [containerName]: eventSource
      }));
    } catch (error) {
      console.error(`Error setting up SSE for ${containerName}:`, error);
      setStreamError(true);
    }
  };

  const handleToggle = async (containerName, checked) => {
    try {
      const action = checked ? 'start' : 'stop';
      await containerService.controlContainer(containerName, action);

      // Optimistically update the UI
      setServers(prevServers =>
        prevServers.map(server =>
          server.container_name === containerName
            ? { ...server, status: checked ? 'running' : 'stopped' }
            : server
        )
      );
    } catch (error) {
      console.error(`Error toggling ${containerName}:`, error);
      // Revert the UI change on error
      setServers(prevServers =>
        prevServers.map(server =>
          server.container_name === containerName
            ? { ...server, status: checked ? 'stopped' : 'running' }
            : server
        )
      );
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setStreamError(false);
    try {
      const response = await containerService.getExternalServices('stt');
      const services = response.data;

      // Update servers list
      setServers(prevServers => {
        const updatedServers = services.map(service => {
          const existingServer = prevServers.find(s => s.container_name === service.container_name);
          return existingServer ? { ...existingServer, ...service } : { ...service, status: 'unknown' };
        });
        return updatedServers;
      });

      // Refresh status for each service
      services.forEach(service => fetchServiceStatus(service.container_name));
    } catch (error) {
      console.error('Error refreshing services:', error);
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading && servers.length === 0) {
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
          sx={{ px: 3 }}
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
            <Button color="inherit" size="small" onClick={handleRefresh}>
              RETRY
            </Button>
          }
        >
          Real-time updates disconnected. Data may be stale.
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} indicatorColor="primary">
          <Tab label="Server Management" />
          <Tab label="Advanced Settings" />
        </Tabs>
      </Box>

      <TabPanel value={activeTab} index={0}>
        <Box>
          {servers.map(server => (
            <ServerCard
              key={server.container_name}
              server={server}
              onToggle={handleToggle}
              loading={loading}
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
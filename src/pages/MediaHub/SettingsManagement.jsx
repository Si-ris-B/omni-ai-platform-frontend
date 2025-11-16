// FILE: src/pages/MediaHub/SettingsManagement.jsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Tabs, Tab, LinearProgress, Alert, Button, Paper, Grid,
  FormControl, InputLabel, Select, MenuItem, TextField, Switch, FormControlLabel,
  Tooltip, Accordion, AccordionSummary, AccordionDetails, Slider, Chip
} from '@mui/material';
import {
  Storage as StorageIcon, Mic as MicIcon, Save as SaveIcon,
  Refresh as RefreshIcon, Info as InfoIcon, ExpandMore as ExpandMoreIcon,
  Dns as DnsIcon, Settings as SettingsIcon, CheckCircle as CheckCircleIcon,
  PowerSettingsNew as PowerSettingsNewIcon
} from '@mui/icons-material';

import containerService from '../../services/containerService';
import { languages } from './languages';
import ServerCard from './ServerCard';

// --- CHILD COMPONENTS FOR SETTINGS ---

const TabPanel = ({ children, value, index }) => (
  <div role="tabpanel" hidden={value !== index}>
    {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
  </div>
);

const ModelSettingsCard = ({ settings, setSettings, onSave, onToggleModel, modelStatus, isLoading }) => {
  if (!settings) return <LinearProgress sx={{ mt: 2 }} />;

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const isModelLoaded = modelStatus === 'model_loaded';

  return (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <DnsIcon sx={{ mr: 1, color: 'text.secondary' }} />
        <Typography>Model Configuration</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Paper variant="outlined" sx={{ p: 2, mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="body2" color="text.secondary">Model Status</Typography>
            <Chip
              icon={isModelLoaded ? <CheckCircleIcon /> : <PowerSettingsNewIcon />}
              label={modelStatus ? modelStatus.replace(/_/g, ' ') : 'Unknown'}
              color={isModelLoaded ? 'success' : (modelStatus === 'unavailable' ? 'error' : 'default')}
              size="small"
            />
          </Box>
          <FormControlLabel
            control={<Switch checked={isModelLoaded} onChange={(e) => onToggleModel(e.target.checked)} disabled={isLoading || modelStatus === 'unavailable'} />}
            label={isModelLoaded ? "Unload Model" : "Load Model"}
          />
        </Paper>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Model Size or Path" value={settings.model_size_or_path || ''} onChange={(e) => handleChange('model_size_or_path', e.target.value)} size="small" helperText="e.g., 'base.en', 'openai/whisper-large-v3'" />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Device</InputLabel>
              <Select value={settings.device || 'auto'} label="Device" onChange={(e) => handleChange('device', e.target.value)}>
                <MenuItem value="auto">Auto</MenuItem>
                <MenuItem value="cuda">CUDA (GPU)</MenuItem>
                <MenuItem value="cpu">CPU</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Compute Type (Precision)</InputLabel>
              <Select value={settings.compute_type || 'default'} label="Compute Type (Precision)" onChange={(e) => handleChange('compute_type', e.target.value)}>
                {['default', 'auto', 'int8', 'int8_float16', 'float16', 'float32'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="GPU Device Indices" value={settings.device_index || '0'} onChange={(e) => handleChange('device_index', e.target.value)} size="small" helperText="Comma-separated, e.g., 0,1" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="CPU Threads" type="number" value={settings.cpu_threads === 0 ? '' : settings.cpu_threads || ''} onChange={(e) => handleChange('cpu_threads', Number(e.target.value))} size="small" placeholder="0 for auto" />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Number of Workers" type="number" value={settings.num_workers || 1} onChange={(e) => handleChange('num_workers', Number(e.target.value))} size="small" />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={onSave} disabled={isLoading}>
            Save Model Settings
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

const TranscriptionSettingsCard = ({ settings, setSettings, onSave, isLoading }) => {
  if (!settings) return <LinearProgress sx={{ mt: 2 }} />;

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSliderChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: parseFloat(value) }));
  };

  return (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <SettingsIcon sx={{ mr: 1, color: 'text.secondary' }} />
        <Typography>Global Transcription Parameters</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}><FormControl fullWidth size="small"><InputLabel>Language</InputLabel><Select value={settings.language || ''} label="Language" onChange={(e) => handleChange('language', e.target.value)}>{languages.map(lang => <MenuItem key={lang.code} value={lang.code}>{lang.name}</MenuItem>)}</Select></FormControl></Grid>
          <Grid item xs={12} md={6}><FormControl fullWidth size="small"><InputLabel>Task</InputLabel><Select value={settings.task || 'transcribe'} label="Task" onChange={(e) => handleChange('task', e.target.value)}><MenuItem value="transcribe">Transcribe</MenuItem><MenuItem value="translate">Translate to English</MenuItem></Select></FormControl></Grid>
          <Grid item xs={12} md={6}><TextField fullWidth multiline rows={2} label="Initial Prompt" value={settings.initial_prompt || ''} onChange={(e) => handleChange('initial_prompt', e.target.value)} size="small" helperText="Optional text to provide as context." /></Grid>
          <Grid item xs={12} md={6}><FormControlLabel control={<Switch checked={settings.word_timestamps || false} onChange={(e) => handleChange('word_timestamps', e.target.checked)} />} label="Word-level Timestamps" /><FormControlLabel control={<Switch checked={settings.vad_filter || false} onChange={(e) => handleChange('vad_filter', e.target.checked)} />} label="VAD Filter" /><FormControlLabel control={<Switch checked={settings.condition_on_previous_text || false} onChange={(e) => handleChange('condition_on_previous_text', e.target.checked)} />} label="Condition on Previous Text" /></Grid>

          <Grid item xs={12}><Typography variant="overline" color="text.secondary">Advanced Decoding Options</Typography></Grid>

          <Grid item xs={6} md={3}><TextField fullWidth label="Beam Size" type="number" InputProps={{ inputProps: { min: 0 } }} value={settings.beam_size || 5} onChange={(e) => handleChange('beam_size', Number(e.target.value))} size="small" /></Grid>
          <Grid item xs={6} md={3}><TextField fullWidth label="Best Of" type="number" InputProps={{ inputProps: { min: 0 } }} value={settings.best_of || 5} onChange={(e) => handleChange('best_of', Number(e.target.value))} size="small" /></Grid>
          <Grid item xs={6} md={3}><TextField fullWidth label="Patience" type="number" InputProps={{ inputProps: { step: "0.1", min: 0 } }} value={settings.patience || 1.0} onChange={(e) => handleChange('patience', parseFloat(e.target.value))} size="small" /></Grid>
          <Grid item xs={6} md={3}><TextField fullWidth label="Length Penalty" type="number" InputProps={{ inputProps: { step: "0.1", min: 0 } }} value={settings.length_penalty || 1.0} onChange={(e) => handleChange('length_penalty', parseFloat(e.target.value))} size="small" /></Grid>
          <Grid item xs={6} md={3}><TextField fullWidth label="Repetition Penalty" type="number" InputProps={{ inputProps: { step: "0.1", min: 0 } }} value={settings.repetition_penalty || 1.0} onChange={(e) => handleChange('repetition_penalty', parseFloat(e.target.value))} size="small" /></Grid>
          <Grid item xs={6} md={3}><TextField fullWidth label="No Repeat N-gram Size" type="number" InputProps={{ inputProps: { min: 0 } }} value={settings.no_repeat_ngram_size || 0} onChange={(e) => handleChange('no_repeat_ngram_size', Number(e.target.value))} size="small" /></Grid>

          <Grid item xs={12}><Typography variant="overline" color="text.secondary">Thresholds</Typography></Grid>

          <Grid item xs={12} md={3}><Typography gutterBottom>Temperature: {settings.temperature}</Typography><Slider value={settings.temperature || 0} onChange={(e,v) => handleSliderChange('temperature', v)} step={0.1} min={0} max={1.0} valueLabelDisplay="auto"/></Grid>
          <Grid item xs={12} md={3}><Typography gutterBottom>Compression Ratio: {settings.compression_ratio_threshold}</Typography><Slider value={settings.compression_ratio_threshold || 2.4} onChange={(e,v) => handleSliderChange('compression_ratio_threshold', v)} step={0.1} min={0} max={5} valueLabelDisplay="auto"/></Grid>
          <Grid item xs={12} md={3}><Typography gutterBottom>Log Probability: {settings.log_prob_threshold}</Typography><Slider value={settings.log_prob_threshold || -1.0} onChange={(e,v) => handleSliderChange('log_prob_threshold', v)} step={0.1} min={-5} max={0} valueLabelDisplay="auto"/></Grid>
          <Grid item xs={12} md={3}><Typography gutterBottom>No Speech: {settings.no_speech_threshold}</Typography><Slider value={settings.no_speech_threshold || 0.6} onChange={(e,v) => handleSliderChange('no_speech_threshold', v)} step={0.05} min={0} max={1} valueLabelDisplay="auto"/></Grid>
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={onSave} disabled={isLoading}>
            Save Global Settings
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

const ServiceManagementTab = ({ services, onToggle, isLoading }) => (
  <Box>
    {isLoading && services.length === 0 ? <LinearProgress /> :
      services.length > 0 ? (
        services.map(server => (
          <ServerCard key={server.machine_name} server={server} onToggle={onToggle} loading={isLoading} />
        ))
      ) : (
        <Typography color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>No services found.</Typography>
      )}
  </Box>
);

const SttConfigurationTab = ({ sttServices, showNotification }) => {
  const [selectedService, setSelectedService] = useState(null);
  const [modelSettings, setModelSettings] = useState(null);
  const [transcriptionSettings, setTranscriptionSettings] = useState(null);
  const [modelStatus, setModelStatus] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);

  useEffect(() => {
    const fetchGlobalSettings = async () => {
      try {
        const response = await containerService.getTranscriptionSettings();
        setTranscriptionSettings(response.data);
      } catch (e) { showNotification('error', 'Could not load global transcription settings.'); }
    };
    fetchGlobalSettings();
    if (sttServices.length > 0 && !selectedService) {
      setSelectedService(sttServices[0]);
    }
  }, [sttServices, selectedService, showNotification]);

  useEffect(() => {
    if (selectedService) {
      const fetchAllSettings = async () => {
        setIsLoadingStatus(true);
        setModelSettings(null);
        setModelStatus(null);
        try {
          const [modelRes, statusRes] = await Promise.all([
            containerService.getModelSettings(selectedService.machine_name),
            containerService.getSTTServiceStatus(selectedService.machine_name)
          ]);
          setModelSettings(modelRes.data);
          setModelStatus(statusRes.data.service_status);
        } catch (e) { showNotification('error', `Could not load settings for ${selectedService.display_name}.`); }
        finally { setIsLoadingStatus(false); }
      };
      fetchAllSettings();
    }
  }, [selectedService, showNotification]);

  const handleSaveModelSettings = async () => {
    if (!selectedService || !modelSettings) return;
    setIsSaving(true);
    try {
      await containerService.updateModelSettings(selectedService.machine_name, modelSettings);
      showNotification('success', 'Model settings saved successfully.');
    } catch (e) { showNotification('error', 'Failed to save model settings.'); } finally { setIsSaving(false); }
  };

  const handleSaveTranscriptionSettings = async () => {
    if (!transcriptionSettings) return;
    setIsSaving(true);
    try {
      await containerService.updateTranscriptionSettings(transcriptionSettings);
      showNotification('success', 'Global transcription settings saved.');
    } catch (e) { showNotification('error', 'Failed to save global settings.'); } finally { setIsSaving(false); }
  };

  const handleToggleModel = async (load) => {
    if (!selectedService) return;
    const action = load ? 'load' : 'unload';
    setIsLoadingStatus(true);
    try {
      await containerService.controlSTTModel(selectedService.machine_name, action);
      const res = await containerService.getSTTServiceStatus(selectedService.machine_name);
      setModelStatus(res.data.service_status);
      showNotification('success', `Model ${action} command sent.`);
    } catch (e) {
      showNotification('error', `Failed to ${action} model.`);
    } finally {
      setIsLoadingStatus(false);
    }
  };

  if (sttServices.length === 0) { return (<Paper sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">No STT services are configured in the system.</Typography></Paper>); }

  return (
    <Box>
      <FormControl fullWidth component={Paper} sx={{ p: 2, mb: 3 }}>
        <InputLabel>Select Service to Configure</InputLabel>
        <Select value={selectedService?.machine_name || ''} label="Select Service to Configure" onChange={(e) => setSelectedService(sttServices.find(s => s.machine_name === e.target.value))}>
          {sttServices.map(s => <MenuItem key={s.machine_name} value={s.machine_name}>{s.display_name}</MenuItem>)}
        </Select>
      </FormControl>

      {selectedService && <ModelSettingsCard settings={modelSettings} setSettings={setModelSettings} onSave={handleSaveModelSettings} onToggleModel={handleToggleModel} modelStatus={modelStatus} isLoading={isSaving || isLoadingStatus} />}
      <TranscriptionSettingsCard settings={transcriptionSettings} setSettings={setTranscriptionSettings} onSave={handleSaveTranscriptionSettings} isLoading={isSaving} />
    </Box>
  );
};

const SettingsManagement = () => {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [notification, setNotification] = useState({ show: false, msg: '', severity: 'info' });

  const showNotification = useCallback((severity, msg) => { setNotification({ show: true, msg, severity }); }, []);

  const fetchAllServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await containerService.getExternalServices();
      const servicesData = await Promise.all(response.data.map(async s => {
        try { const statusRes = await containerService.getContainerStatus(s.container_name); return { ...s, ...statusRes.data }; } catch (e) { return { ...s, status: 'not_found' }; }
      }));
      setServices(servicesData);
    } catch (e) { showNotification('error', 'Failed to fetch service list.'); }
    finally { setIsLoading(false); }
  }, [showNotification]);

  useEffect(() => { fetchAllServices(); }, [fetchAllServices]);

  const handleToggle = async (containerName, start) => {
    const action = start ? 'start' : 'stop';
    const originalServices = JSON.parse(JSON.stringify(services));
    try {
      setServices(prev => prev.map(s => s.container_name === containerName ? { ...s, status: 'loading' } : s));
      await containerService.controlContainer(containerName, action);
      showNotification('success', `Command to ${action} '${containerName}' sent.`);
      setTimeout(fetchAllServices, 2000);
    } catch (e) {
      showNotification('error', `Failed to ${action} service '${containerName}'.`);
      setServices(originalServices);
    }
  };

  const sttServices = services.filter(s => s.service_type === 'stt');

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
      {notification.show && <Alert severity={notification.severity} onClose={() => setNotification(p => ({ ...p, show: false }))} sx={{ mb: 2 }}>{notification.msg}</Alert>}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">Settings Management</Typography>
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchAllServices} disabled={isLoading}>Refresh</Button>
      </Box>
      <Typography variant="body1" color="text.secondary" paragraph>
        Monitor service containers and configure system parameters.
      </Typography>
      <Paper variant="outlined">
        <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Service Management" icon={<StorageIcon />} iconPosition="start" />
          <Tab label="STT Configuration" icon={<MicIcon />} iconPosition="start" />
        </Tabs>
        <TabPanel value={activeTab} index={0}><ServiceManagementTab services={services} onToggle={handleToggle} isLoading={isLoading} /></TabPanel>
        <TabPanel value={activeTab} index={1}><SttConfigurationTab sttServices={sttServices} showNotification={showNotification} /></TabPanel>
      </Paper>
    </Box>
  );
};

export default SettingsManagement;
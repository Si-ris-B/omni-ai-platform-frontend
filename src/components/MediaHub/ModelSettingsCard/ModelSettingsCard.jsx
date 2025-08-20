// src/components/MediaHub/ModelSettingsCard/ModelSettingsCard.jsx
import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Divider
} from '@mui/material';

function ModelSettingsCard({
                             selectedModel,
                             setSelectedModel,
                             selectedSize,
                             setSelectedSize,
                             outputFormat,
                             setOutputFormat,
                             shouldTranslate,
                             setShouldTranslate,
                             selectedLang,
                             setSelectedLang
                           }) {
  const modelOptions = {
    'faster-whisper': ['tiny', 'base', 'small', 'medium', 'large-v1', 'large-v2', 'large-v3'],
    'parakeet': ['small', 'medium', 'large'],
    'voxtrol': ['standard', 'enhanced', 'premium']
  };

  const languages = [
    "English (Original)",
    "Spanish",
    "French",
    "German",
    "Japanese",
    "Chinese",
    "Portuguese"
  ];

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Transcription Settings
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
          >
            <MenuItem value="text">Text</MenuItem>
            <MenuItem value="srt">SRT Subtitles</MenuItem>
          </Select>
        </FormControl>

        <FormControlLabel
          control={
            <Switch
              checked={shouldTranslate}
              onChange={(e) => setShouldTranslate(e.target.checked)}
            />
          }
          label="Translate to English"
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth size="small">
          <InputLabel>Language</InputLabel>
          <Select
            value={selectedLang}
            label="Language"
            onChange={(e) => setSelectedLang(e.target.value)}
          >
            {languages.map((lang) => (
              <MenuItem key={lang} value={lang}>
                {lang}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Divider sx={{ my: 2 }} />

        <Typography variant="body2" color="text.secondary">
          <strong>Faster Whisper:</strong> Fast and accurate, best for most use cases
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          <strong>Parakeet:</strong> Optimized for long-form content
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          <strong>Voxtrol:</strong> Premium model for highest accuracy
        </Typography>
      </CardContent>
    </Card>
  );
}

export default ModelSettingsCard;

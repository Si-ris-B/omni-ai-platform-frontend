// FILE: src/pages/MediaHub/ServerCard.jsx

import React from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Grid,
  Avatar, Button, alpha, styled, Paper, Stack, LinearProgress
} from '@mui/material';
import {
  Storage as StorageIcon, Link as LinkIcon,
  PlayArrow as PlayIcon, Stop as StopIcon
} from '@mui/icons-material';

const StatisticCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  height: '100%',
  backgroundColor: alpha(theme.palette.grey[500], 0.05),
}));

const ServiceToggleButton = styled(Button)(({ theme, active }) => ({
  fontWeight: 600,
  color: active ? theme.palette.error.main : theme.palette.success.main,
  borderColor: active ? alpha(theme.palette.error.main, 0.5) : alpha(theme.palette.success.main, 0.5),
  '&:hover': {
    borderColor: active ? theme.palette.error.main : theme.palette.success.main,
    backgroundColor: active ? alpha(theme.palette.error.main, 0.1) : alpha(theme.palette.success.main, 0.1),
  },
}));

const ServerCard = ({ server, onToggle, loading }) => {
  const isRunning = server.status === 'running';
  const isFound = server.status !== 'not_found';
  const isTransitioning = loading || server.status === 'restarting' || server.status === 'starting';

  return (
    <Card variant="outlined" sx={{ mb: 2, position: 'relative', overflow: 'hidden' }}>
      {isTransitioning && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, width: '100%' }} />}
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ width: 48, height: 48, bgcolor: isRunning ? 'success.light' : 'grey.300', mr: 2 }}>
              <StorageIcon sx={{ color: isRunning ? 'success.dark' : 'text.secondary' }} />
            </Avatar>
            <Box>
              <Typography variant="h6">{server.display_name}</Typography>
              <Typography variant="body2" color="text.secondary">{server.description}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: '100px' }}>
            <Chip
              label={server.status?.replace(/_/g, ' ').toUpperCase()}
              color={isRunning ? 'success' : (isFound ? 'default' : 'error')}
              size="small"
              sx={{ mb: 1 }}
            />
            <ServiceToggleButton
              active={isRunning ? 1 : 0}
              onClick={() => onToggle(server.container_name, !isRunning)}
              disabled={!isFound || isTransitioning}
              startIcon={isRunning ? <StopIcon /> : <PlayIcon />}
              variant="outlined"
              size="small"
            >
              {isRunning ? 'Stop' : 'Start'}
            </ServiceToggleButton>
          </Box>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <StatisticCard variant="outlined">
              <Typography variant="overline" color="text.secondary">Service Details</Typography>
              <Stack spacing={0.5} mt={1}>
                <Typography variant="body2"><b>Machine Name:</b> {server.machine_name}</Typography>
                <Typography variant="body2"><b>Container:</b> {server.container_name}</Typography>
                <Typography variant="body2"><b>Container ID:</b> {server.container_id?.substring(0, 12) || 'N/A'}</Typography>
              </Stack>
            </StatisticCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <StatisticCard variant="outlined">
              <Typography variant="overline" color="text.secondary">Info</Typography>
              <Stack spacing={0.5} mt={1}>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                  <LinkIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  <b>URL:</b>&nbsp;{server.service_url || 'N/A'}
                </Typography>
                <Typography variant="body2"><b>Type:</b> <Chip label={server.service_type?.toUpperCase()} size="small" variant="outlined" /></Typography>
                <Typography variant="body2"><b>Default:</b> <Chip label={server.is_default ? 'YES' : 'NO'} size="small" color={server.is_default ? 'success' : 'default'} /></Typography>
              </Stack>
            </StatisticCard>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ServerCard;
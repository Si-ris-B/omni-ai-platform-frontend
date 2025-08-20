// src/components/common/MediaCard.jsx
import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Button
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import FilePreview from '../FileUploadArea/FileUploadArea';

function MediaCard({ file, onRemove }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardMedia sx={{ pt: '56.25%', position: 'relative' }}>
        <FilePreview file={file} />
      </CardMedia>
      <CardContent sx={{ flexGrow: 1, p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography variant="body2" noWrap title={file.title} gutterBottom>
          {file.title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textTransform: 'capitalize' }}
        >
          {file.file_type.toLowerCase()}
        </Typography>
      </CardContent>
      <CardActions sx={{ p: 1, pt: 0 }}>
        <Button
          size="small"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => onRemove(file.id)}
          fullWidth
        >
          Remove
        </Button>
      </CardActions>
    </Card>
  );
}

export default MediaCard;

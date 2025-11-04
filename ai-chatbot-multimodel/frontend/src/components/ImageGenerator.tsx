import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import { ImageOutlined as ImageIcon } from '@mui/icons-material';
import { imageService } from '../services/api';
import { GeneratedImage } from '../../../shared/src/types';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [size, setSize] = useState('1024x1024');
  const [quality, setQuality] = useState<'standard' | 'hd'>('standard');

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await imageService.generateImage(prompt, size, quality);
      setImages(response.images);
    } catch (err: any) {
      setError(err.message || 'Erro ao gerar imagem');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        🎨 Gerador de Imagens
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Descreva a imagem que você quer gerar..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
          sx={{ mb: 2 }}
        />

        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Tamanho</InputLabel>
            <Select
              value={size}
              label="Tamanho"
              onChange={(e) => setSize(e.target.value)}
              disabled={loading}
            >
              <MenuItem value="1024x1024">1024x1024</MenuItem>
              <MenuItem value="1792x1024">1792x1024 (Wide)</MenuItem>
              <MenuItem value="1024x1792">1024x1792 (Tall)</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Qualidade</InputLabel>
            <Select
              value={quality}
              label="Qualidade"
              onChange={(e) => setQuality(e.target.value as 'standard' | 'hd')}
              disabled={loading}
            >
              <MenuItem value="standard">Standard</MenuItem>
              <MenuItem value="hd">HD</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={handleGenerate}
          disabled={!prompt.trim() || loading}
          startIcon={loading ? <CircularProgress size={20} /> : <ImageIcon />}
        >
          {loading ? 'Gerando...' : 'Gerar Imagem'}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Galeria de Imagens */}
      {images.length > 0 && (
        <Box>
          <Typography variant="h6" gutterBottom fontWeight={600}>
            Imagens Geradas
          </Typography>

          <Grid container spacing={2}>
            {images.map((img, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card>
                  <CardMedia
                    component="img"
                    image={img.url}
                    alt={img.prompt}
                    sx={{ height: 400, objectFit: 'cover' }}
                  />
                  <CardContent>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Prompt:</strong> {img.prompt}
                    </Typography>
                    {img.revisedPrompt && (
                      <Typography variant="body2" color="text.secondary">
                        <strong>Prompt Revisado:</strong> {img.revisedPrompt}
                      </Typography>
                    )}
                    <Box sx={{ mt: 1 }}>
                      <Chip label={img.size} size="small" />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default ImageGenerator;

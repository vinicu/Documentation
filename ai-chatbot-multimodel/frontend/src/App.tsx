import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Chat as ChatIcon,
  Image as ImageIcon,
  VideoLibrary as VideoIcon,
  RecordVoiceOver as VoiceIcon,
  Extension as ExtensionIcon,
  Settings as SettingsIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from '@mui/icons-material';

import ChatInterface from './components/ChatInterface';
import ImageGenerator from './components/ImageGenerator';
import { LLMProvider } from '../../shared/src/types';

const drawerWidth = 280;

function App() {
  // Estado
  const [darkMode, setDarkMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'image' | 'video' | 'voice' | 'external'>('chat');
  const [routingMode, setRoutingMode] = useState<'auto' | 'manual'>('auto');
  const [selectedProvider, setSelectedProvider] = useState<LLMProvider | ''>('');

  // Tema
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#6366f1', // Indigo
      },
      secondary: {
        main: '#ec4899', // Pink
      },
      background: {
        default: darkMode ? '#0f172a' : '#f8fafc',
        paper: darkMode ? '#1e293b' : '#ffffff',
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
  });

  // Menu items
  const menuItems = [
    { id: 'chat', label: 'Chat', icon: <ChatIcon /> },
    { id: 'image', label: 'Imagens', icon: <ImageIcon /> },
    { id: 'video', label: 'Vídeos', icon: <VideoIcon />, disabled: true },
    { id: 'voice', label: 'Voz', icon: <VoiceIcon />, disabled: true },
    { id: 'external', label: 'Integrações', icon: <ExtensionIcon />, disabled: true },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100vh' }}>
        {/* AppBar */}
        <AppBar
          position="fixed"
          sx={{
            zIndex: (theme) => theme.zIndex.drawer + 1,
            background: darkMode
              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setDrawerOpen(!drawerOpen)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>

            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
              🎯 O SWITCH
            </Typography>

            <Chip
              label={routingMode === 'auto' ? '🧠 Modo Automático' : '🎯 Modo Manual'}
              color={routingMode === 'auto' ? 'success' : 'warning'}
              size="small"
              sx={{ mr: 2 }}
            />

            <IconButton color="inherit" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Drawer */}
        <Drawer
          variant="temporary"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
        >
          <Toolbar />
          <Box sx={{ overflow: 'auto', p: 2 }}>
            {/* Configurações de Roteamento */}
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Configurações
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={routingMode === 'auto'}
                  onChange={(e) => setRoutingMode(e.target.checked ? 'auto' : 'manual')}
                />
              }
              label="Roteamento Automático"
              sx={{ mb: 2 }}
            />

            {routingMode === 'manual' && (
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Provedor</InputLabel>
                <Select
                  value={selectedProvider}
                  label="Provedor"
                  onChange={(e) => setSelectedProvider(e.target.value as LLMProvider)}
                >
                  <MenuItem value="">
                    <em>Auto</em>
                  </MenuItem>
                  <MenuItem value={LLMProvider.OPENAI}>OpenAI (GPT-4o)</MenuItem>
                  <MenuItem value={LLMProvider.CLAUDE}>Claude 3.5 Sonnet</MenuItem>
                  <MenuItem value={LLMProvider.GEMINI}>Gemini 1.5 Pro</MenuItem>
                  <MenuItem value={LLMProvider.PERPLEXITY}>Perplexity</MenuItem>
                  <MenuItem value={LLMProvider.MISTRAL}>Mistral AI</MenuItem>
                </Select>
              </FormControl>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Menu de Navegação */}
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Funcionalidades
            </Typography>

            <List>
              {menuItems.map((item) => (
                <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    selected={currentView === item.id}
                    disabled={item.disabled}
                    onClick={() => {
                      setCurrentView(item.id as any);
                      setDrawerOpen(false);
                    }}
                    sx={{
                      borderRadius: 1,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: currentView === item.id ? 'white' : 'inherit',
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
                    {item.disabled && (
                      <Chip label="Em breve" size="small" sx={{ ml: 1 }} />
                    )}
                  </ListItemButton>
                </ListItem>
              ))}
            </List>

            <Divider sx={{ my: 2 }} />

            {/* Informações */}
            <Box sx={{ p: 2, backgroundColor: theme.palette.action.hover, borderRadius: 1 }}>
              <Typography variant="caption" display="block" gutterBottom>
                <strong>O Switch</strong>
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary">
                "Um prompt. Todos os resultados."
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                v1.0.0
              </Typography>
            </Box>
          </Box>
        </Drawer>

        {/* Conteúdo Principal */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            mt: 8,
            height: 'calc(100vh - 64px)',
            overflow: 'hidden',
          }}
        >
          {currentView === 'chat' && (
            <ChatInterface
              routingMode={routingMode}
              selectedProvider={selectedProvider || undefined}
            />
          )}
          {currentView === 'image' && <ImageGenerator />}
          {currentView === 'video' && (
            <Box sx={{ textAlign: 'center', mt: 10 }}>
              <VideoIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Geração de Vídeos
              </Typography>
              <Typography color="text.secondary">
                Em desenvolvimento. APIs em private beta.
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;

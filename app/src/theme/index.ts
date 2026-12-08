import { Platform } from 'react-native';

export const colors = {
  bg: '#FFF6F9',
  card: '#FFFFFF',
  text: '#4A3B47',
  muted: '#9A8794',
  border: '#F3E3EA',
  primary: '#F48FB1',
  primaryDark: '#D96C93',
  primarySoft: '#FFE4EC',
  blue: '#90CAF9',
  blueSoft: '#E3F2FD',
  mint: '#A5D6A7',
  mintSoft: '#E8F5E9',
  lemon: '#FFD54F',
  lemonSoft: '#FFF8E1',
  lilac: '#CE93D8',
  lilacSoft: '#F3E5F5',
  peach: '#FFAB91',
  peachSoft: '#FBE9E7',
  danger: '#E57373',
  white: '#FFFFFF',
};

export const babyColors = ['#F48FB1', '#90CAF9', '#A5D6A7', '#FFD54F', '#CE93D8', '#FFAB91'];
export const babyAvatars = ['👶', '🐣', '🐻', '🐰', '🦄', '🐥', '🐼', '🦊', '🐱', '🐨'];

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const fonts = {
  title: 'Fredoka_600SemiBold',
  titleMedium: 'Fredoka_500Medium',
  body: 'Nunito_400Regular',
  bodyBold: 'Nunito_700Bold',
};

export const shadow = Platform.select({
  android: { elevation: 2 },
  default: {
    shadowColor: '#D96C93',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
});

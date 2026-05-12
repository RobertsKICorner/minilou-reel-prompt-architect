import { TokenMode } from './types';

export function selectSceneCount(tokenMode: TokenMode): number {
  switch (tokenMode) {
    case 'low':
      return 4;
    case 'medium':
      return 5 + Math.round(Math.random());
    case 'high':
      return 6 + Math.floor(Math.random() * 3);
  }
}

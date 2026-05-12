import { InputType } from './types';

export function detectInputMode(
  hasProductImage: boolean,
  isProductFocusScene: boolean,
  isSymbolicScene: boolean
): InputType {
  if (hasProductImage && isProductFocusScene && !isSymbolicScene) {
    return 'image-to-video';
  }
  if (isSymbolicScene || !hasProductImage) {
    return 'text-to-video';
  }
  return 'hybrid';
}

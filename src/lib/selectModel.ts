import { InputType, RecommendedModel } from './types';

export interface ModelSelection {
  model: RecommendedModel;
  inputType: InputType;
  useProductImage: boolean;
}

export function selectModel(
  sceneTitle: string,
  purpose: string,
  hasProductImage: boolean,
  isLastScene: boolean
): ModelSelection {
  const combined = `${sceneTitle} ${purpose}`.toLowerCase();

  if (isLastScene) {
    return {
      model: 'Higgsfield',
      inputType: hasProductImage ? 'image-to-video' : 'text-to-video',
      useProductImage: hasProductImage,
    };
  }

  const isPackshot =
    combined.includes('packshot') ||
    combined.includes('product shot') ||
    combined.includes('endcard');
  if (isPackshot && hasProductImage) {
    return { model: 'Higgsfield', inputType: 'image-to-video', useProductImage: true };
  }

  const isSymbolic =
    combined.includes('werkstatt') ||
    combined.includes('landschaft') ||
    combined.includes('herkunft') ||
    combined.includes('origin') ||
    combined.includes('workshop') ||
    combined.includes('landscape') ||
    combined.includes('symbolic') ||
    combined.includes('problem') ||
    combined.includes('contrast');
  if (isSymbolic) {
    return { model: 'Kling', inputType: 'text-to-video', useProductImage: false };
  }

  const hasMovement =
    combined.includes('transformation') ||
    combined.includes('bewegung') ||
    combined.includes('bauen') ||
    combined.includes('spielen') ||
    combined.includes('building') ||
    combined.includes('playing') ||
    combined.includes('motion');
  if (hasMovement) {
    return {
      model: hasProductImage ? 'Seedance Image-to-Video' : 'Kling',
      inputType: hasProductImage ? 'image-to-video' : 'text-to-video',
      useProductImage: hasProductImage,
    };
  }

  const isCloseup =
    combined.includes('close-up') ||
    combined.includes('detail') ||
    combined.includes('texture') ||
    combined.includes('material') ||
    combined.includes('haptik') ||
    combined.includes('hand');
  if (isCloseup && hasProductImage) {
    return { model: 'Seedance Image-to-Video', inputType: 'image-to-video', useProductImage: true };
  }

  if (hasProductImage) {
    return { model: 'Seedance Image-to-Video', inputType: 'image-to-video', useProductImage: true };
  }

  return { model: 'Seedance Text-to-Video', inputType: 'text-to-video', useProductImage: false };
}

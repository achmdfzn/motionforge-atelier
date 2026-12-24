import type { ProductionMeta } from '../types';
import { FPS, TOTAL_FRAMES } from './shots';

export { DendaKopiLab250rbProduction, buildSubtitles } from './Production';
export {
  DendaKopiLab250rbThumbProduction,
  dendaKopiLab250rbThumbMeta,
  computeThumbFocalPx,
  THUMB_FOCAL_WORLD,
} from './Thumbnail';

export const dendaKopiLab250rbMeta: ProductionMeta = {
  id: 'denda-kopi-lab-250rb',
  title: 'Niat Ngirit Malah Tekor 262RB di Lab!',
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: TOTAL_FRAMES,
};

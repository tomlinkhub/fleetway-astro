import { SHOW_FINANCING } from '../config/site.ts';
import type { Vehicle } from '../data/types.ts';

/** The ONLY gate for financing UI/copy: global flag AND this unit is financeable. */
export const canShowFinancing = (v: Pick<Vehicle, 'financeable'>): boolean => SHOW_FINANCING && v.financeable === true;

import { backdrop } from './backdrop';
import { deskLayer, keyboardLayer, riserLayer } from './desk';
import { catLayer, monitorLayer } from './monitor';
import { plantLayer } from './plant';
import { lampLayer, shelfLayer } from './shelf';
import { d20Layer, floppiesLayer, mugLayer, padLayer, pensLayer, walkmanLayer } from './props';
import type { Layer } from './lib';

/** Paint order, back to front. */
export const layers: Layer[] = [
  ...backdrop, deskLayer, shelfLayer, riserLayer, monitorLayer, catLayer,
  pensLayer, plantLayer, keyboardLayer, lampLayer, d20Layer, floppiesLayer, padLayer, walkmanLayer, mugLayer,
];

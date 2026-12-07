import teamRaw from './data/teamdata.txt?raw';
import benchRaw from './data/benchdata.txt?raw';
import { buildBase } from './lib/data.js';
import { buildPercentiles } from './lib/rating.js';

export const BASE = buildBase(teamRaw, benchRaw);
export const PCT = buildPercentiles(BASE);

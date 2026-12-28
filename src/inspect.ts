import type { InspectResult, ResponseInput } from './types.js';

export function inspect(_response: ResponseInput): InspectResult {
  return { block: null, technologies: [] };
}

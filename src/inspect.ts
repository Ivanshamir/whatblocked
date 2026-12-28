interface ResponseInput {
  status?: number;
}

interface InspectResult {
  block: null;
  technologies: never[];
}

export function inspect(_response: ResponseInput): InspectResult {
  return { block: null, technologies: [] };
}

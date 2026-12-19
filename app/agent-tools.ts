import { isThoraxFit } from './thorax-fit.ts';
import { isEstimatedThoraxNerve } from './male-thorax-nerves.ts';
import { commonGroups } from './common-names.ts';
import { displayName, searchAtlas, prepareAtlas } from './discovery.ts';
import type { Atlas, Concept } from './anatomy';
type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  annotations: { readOnlyHint: boolean };
  execute: (input: unknown) => unknown;
};
function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object.');
  return input as Record<string, unknown>;
}
export function atlasTools(source: Atlas, inspect: (concept: Concept) => void): Tool[] {
  const atlas = prepareAtlas(source);
  return [
    {
      name: 'find_anatomy',
      description: 'Find anatomical structures by name, abbreviation or identifier in this reference body.',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', minLength: 1 } },
        required: ['query'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute(input) {
        const data = record(input);
        if (typeof data.query !== 'string' || !data.query.trim())
          throw new Error('A nonempty query is required.');
        const q = data.query.toLowerCase().trim();
        return searchAtlas(atlas, q, 'en', 30).map((c) => ({
          id: c.id,
          name: displayName(c.name, 'en'),
          reconstructed: isThoraxFit(c.id) || isEstimatedThoraxNerve(c.id),
          illustrative: c.id.startsWith('GUIDE:') && !c.id.startsWith('GUIDE:bp43-'),
          sourceComparison: c.id.startsWith('GUIDE:bp43-'),
          pieces: c.elements.length,
        }));
      },
    },
    {
      name: 'inspect_anatomical_structure',
      description: 'Select an atlas concept in the 3D anatomy and open its visible detail panel.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string' } },
        required: ['id'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
      execute(input) {
        const data = record(input);
        if (typeof data.id !== 'string') throw new Error('An atlas identifier is required.');
        const concept = [...atlas.concepts, ...commonGroups(atlas)].find((c) => c.id === data.id);
        if (!concept) throw new Error('That structure is not present in this atlas.');
        inspect(concept);
        return {
          id: concept.id,
          name: displayName(concept.name, 'en'),
          selectedPieces: concept.elements.length,
        };
      },
    },
  ];
}
export function registerAtlasTools(atlas: Atlas, inspect: (concept: Concept) => void) {
  const context = (
    document as Document & {
      modelContext?: { registerTool: (tool: Tool, options: { signal: AbortSignal }) => void | Promise<void> };
    }
  ).modelContext;
  if (!context?.registerTool) return;
  const lifecycle = new AbortController();
  for (const tool of atlasTools(atlas, inspect)) {
    try {
      void Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => {});
    } catch {
      /* Optional browser capability; the visible UI remains available. */
    }
  }
  return () => lifecycle.abort();
}

// top level script
/**
 * takes parsed piece -> runs candidate generation -> constraints ->
 * Dijstra's Algorithm -> returns FingeredPiece
 */

import { generateCandidates } from "./candidate-generator";
import { extractConstraints } from "./constraint-extractor";
import { dijkstra } from "./dijkstra";
import { Candidate, FingeredNote, FingeredPiece } from "./fingering-types";
import { ParsedPiece } from "./types";

export function assignFingerings(piece: ParsedPiece): FingeredPiece {
  // 1: Generate candidates for every non-rest note
  const allCandidates = new Map<number, Candidate[]>()

  for (const note of piece.notes) {
    if (note.isRest || note.placements.length === 0) continue;

    const candidates = generateCandidates(note.id, note.placements)
    if (candidates.length > 0) {
      allCandidates.set(note.id, candidates)
    }
  }

  // 2: Extract hard constraints from articulation transitions
  const constraints = extractConstraints(piece);

  // 3: Run Dijsktra's to find globally optimal path
  const result = dijkstra(piece, allCandidates, constraints)

  // 4: Build output
  const fingeredNotes: FingeredNote[] = piece.notes.map(note => {
    const winningCandidate = result.assignments.get(note.id);
  
    return {
      id: note.id,
      timeSeconds: note.timeSeconds,
      durationSeconds: note.durationSeconds,
      isRest: note.isRest || note.placements.length === 0,
      selfArticulations: note.selfArticulations,
      transitionArticulation: note.transitionArticulation,
      assignments: winningCandidate?.assignments ?? [],
      handPosition: winningCandidate?.handPosition ?? 0,
      fretSpan: winningCandidate?.fretSpan ?? 0,
    }
  })

  return { notes: fingeredNotes }
}

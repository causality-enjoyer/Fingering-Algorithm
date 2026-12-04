// ============================================================
// debug-exporter.ts
// Run with: tsx src/debug-exporter.ts
// ============================================================

import { parse } from "./parser"
import { assignFingerings } from "./fingering-engine"
import { exportToMessagePack, exportToJsonString, exportToJson } from ".nc /json-exporter"
import { writeFileSync } from 'fs';

function section(title: string): void {
  console.log("\\\\n" + "=".repeat(60))
  console.log(` ${title}`)
  console.log("=".repeat(60))
}

// ============================================================
// TEST 1: Full JSON output — real AlphaTex excerpt
// ============================================================

section("TEST 1: Full JSON output")

const SIMPLE = `
\\artist "Sushant KC"
\\subtitle "Subtitle"
\\title "Muskurayera"
\\hideDynamics
\\track ("Guitar" "Guit.") {
  volume 12
  balance 8
  instrument acousticguitarsteel
}
  \\staff {
    tabs
  }
    \\tuning (E4 B3 G3 D3 A2 E2) {
      label "Guitar Standard Tuning"
    }
    \\displaytranspose 0
    \\ts (4 4)
    \\tempo 84
    \\accidentals auto
    \\clef g2
    \\ottava regular
    \\simile none
    \\ks g
      (0.6 2.5 2.4 0.3 3.2 3.1).8{d txt "Em" dy f instrument acousticguitarsteel beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d txt "G Chord" beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
    |
    \\barLineRight lightlight
      (0.4 2.3 3.2 2.1).8{d txt "D Chord" beam Down beam merge}
      (0.4 2.3 3.2 2.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.4 2.3 3.2 2.1).8{beam Down beam split}
      (3.5 2.4 0.3 3.2 3.1).8{d txt "Cadd9" beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (0.6 2.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (0.4 2.3 3.2 2.1).8{d beam Down beam merge}
      (0.4 2.3 3.2 2.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.4 2.3 3.2 2.1).8{beam Down beam split}
      (3.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (0.6 2.5 2.4 0.3 3.2 3.1).8{d txt "Bridge" beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (0.4 2.3 3.2 2.1).8{d beam Down beam merge}
      (0.4 2.3 3.2 2.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.4 2.3 3.2 2.1).8{beam Down beam split}
    |
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (0.6 2.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (0.4 2.3 3.2 2.1).8{d beam Down beam merge}
      (0.4 2.3 3.2 2.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.4 2.3 3.2 2.1).8{beam Down beam split}
    |
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d txt "Chorus" beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (3.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
    |
      (0.6 2.5 2.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.6 2.5 2.4 0.3 3.2 3.1).8{beam Down beam split}
      (0.4 2.3 3.2 2.1).8{d beam Down beam merge}
      (0.4 2.3 3.2 2.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (0.4 2.3 3.2 2.1).8{beam Down beam split}
    |
    \\barLineRight lightheavy
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{d beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).16{beam Down beam split}
      (0.6 2.5 2.4 0.3 0.2 0.1).8{beam Down beam merge}
      (3.6 2.5 0.4 0.3 3.2 3.1).8{beam Down beam split}

`
const parsed1 = parse(SIMPLE)
const fingered1 = assignFingerings(parsed1)
console.log(exportToJsonString(fingered1, parsed1))

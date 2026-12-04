export type TokenType =
  | "DIRECTIVE" // \tempo \ts \tuning \beaming \ks etc.
  | "NOTE" // fret.string  e.g. "12.2"
  | "REST" // r
  | "CHORD_OPEN" // (
  | "CHORD_CLOSE" // )
  | "MOD_BLOCK" // {contents} — already stripped of braces
  | "DURATION" // .N — already stripped of dot, just the number as string
  | "MEASURE_BAR" // |
  | "DIRECTIVE_ARG"; // argument tokens following a directive

export interface Token {
  type: TokenType;
  value: string;
  line: number; // for error reporting
}

export interface TokenizerOptions {
  skipMetadata: boolean;
  keepDirectives: Set<string>;
}

export function tokenizeEnhanced(
  source: string,
  options: TokenizerOptions = {
    skipMetadata: true,
    keepDirectives: new Set(["tempo", "ts", "tuning"]),
  },
): Token[] {
  const tokens: Token[] = [];
  const lines = source.split("\n");

  let inMetadataBlock = false;
  let braceDepth = 0;
  let bracketDepth = 0;
  let inTrackBlock = false;
  let inStaffBlock = false;

  for (let lineNum = 0; lineNum < lines.length; lineNum++) {
    const line = lines[lineNum];
    let i = 0;
    const ln = lineNum + 1;

    const trimmed = line?.trim();
    if (trimmed === "" || trimmed?.startsWith("//")) continue;

    let lineTokens: Token[] = [];
    let inStringLiteral = false;

    while (i < line?.length) {
      const char = line[i];

      if (char === '"' && (i === 0 || line[i - 1] !== "\\")) {
        inStringLiteral = !inStringLiteral;
        i++;
        continue;
      }

      // only process content if not in string literal
      if (!inStringLiteral) {
        if (char === "{") {
          braceDepth++;
          const lastToken = lineTokens[lineTokens.length - 1];
          if (
            lastToken?.type === "DIRECTIVE" &&
            options.keepDirectives.has(lastToken.value)
          ) {
            inMetadataBlock = false;
          } else if (options.skipMetadata && braceDepth === 1)
            inMetadataBlock = true;
        }
      i++;
      continue;
      }

      if (char === '}') {
        braceDepth --;
        if (braceDepth === 0) {
          inMetadataBlock = false;
        }
        i++;
        continue;
      }

      if (char === '[') {
        bracketDepth++;
        i++;
        continue;
      }

      if (char === ']') {
        braceDepth--;
        i++;
        continue;
      }

      if (options.skipMetadata && inMetadataBlock) {
        i++;
        continue;
      }

      if (line?.substring(i, i+6) === '\\track') {
        inTrackBlock = true;
      }

      if (options.skipMetadata && (inTrackBlock || inStaffBlock)) {
        if (char === '}' && braceDepth === 1) {
          if (inTrackBlock) inTrackBlock = false;
          if (inStaffBlock) inStaffBlock = false;
        }
        i++;
        continue;
      }
    }

    if (!inStringLiteral && line[i] === '\\') {
      const start = i;
      i++;
      let name = '';
      while (i < line?.length && /[\w-]/.test(line[i])) {
        name += line[i];
        i++;
      }
      
      if (!options.skipMetadata || options.keepDirectives.has(name)) {
        lineTokens.push({ type: 'DIRECTIVE', value: name, line: ln});

        let args = '';
        let j = i;
        while (j < line?.length && line[j] !== '{' && line[j] !== '}') {
          args += line[j];
          j++;
        }
        args = args.trim();
        if (args.length > 0) {
          lineTokens.push({ type: "DIRECTIVE_ARG", value: args, line: ln});
        } else {
          while (i < line?.length && line[i] !== '{' && line[i] !== '}') {
            i++;
          }
        }
        continue;
      }

      // Measure bar
        if (line[i] === "|") {
          tokens.push({ type: "MEASURE_BAR", value: "|", line: ln });
          i++;
          continue;
        }

        // Chord open
        if (line[i] === "(") {
          tokens.push({ type: "CHORD_OPEN", value: "(", line: ln });
          i++;
          continue;
        }

        // Chord close
        if (line[i] === ")") {
          tokens.push({ type: "CHORD_CLOSE", value: ")", line: ln });
          i++;
          continue;
        }

        // Mod block: { ... } — may contain nested parens for bend params
        if (line[i] === "{") {
          let content = "";
          i++; // skip opening {
          let depth = 0;
          while (i < line.length) {
            if (line[i] === "(") depth++;
            else if (line[i] === ")") depth--;
            else if (line[i] === "}" && depth === 0) {
              i++; // skip closing }
              break;
            }
            content += line[i];
            i++;
          }
          tokens.push({ type: "MOD_BLOCK", value: content.trim(), line: ln });
          continue;
        }

        // Duration: .N (dot followed by digits)
        if (line[i] === ".") {
          i++; // skip dot
          let num = "";
          while (i < line.length && /\d/.test(line[i])) {
            num += line[i];
            i++;
          }
          if (num.length > 0) {
            tokens.push({ type: "DURATION", value: num, line: ln });
          }
          continue;
        }

        // Rest: 'r' not followed by digit (so we don't confuse with 'r' in identifiers)
        if (
          line[i] === "r" &&
          (i + 1 >= line.length || !/\d/.test(line[i + 1]))
        ) {
          tokens.push({ type: "REST", value: "r", line: ln });
          i++;
          continue;
        }

        // NOTE: fret.string - starts with digit(s), followed by dot, followed by digit(s)
        // We read the fret number here; the dot+string are consumed as DURATION below
        // BUT we need to distinguish note "12.2" from duration ".4"
        // A NOTE is digits at the start of a token (not preceded by .)
        if (/\d/.test(line[i])) {
          let num = "";
          while (i < line.length && /\d/.test(line[i])) {
            num += line[i];
            i++;
          }
          // Check if followed by .digit — that makes it fret.string
          if (
            i < line.length &&
            line[i] === "." &&
            i + 1 < line.length &&
            /\d/.test(line[i + 1])
          ) {
            i++; // skip the dot
            let stringNum = "";
            while (i < line.length && /\d/.test(line[i])) {
              stringNum += line[i];
              i++;
            }
            tokens.push({
              type: "NOTE",
              value: `${num}.${stringNum}`,
              line: ln,
            });
          } else {
            // Just a number without .string — could be a stray arg, skip
            // (shouldn't happen in well-formed AlphaTex)
          }
          continue;
        }
      i++;
    }

    tokens.push(...lineTokens)
  }

  return tokens;
}

// one-star-earth - make.fun entry for
// u-obitoo2005-one-star-reviews-of-planet-earth-82746f2b.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-159
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 2): the planet as a badly managed rental.
// "One star" marks it as a review; the free trial that ends after 80
// years, the cancer-causing sun, the undrinkable water and the
// 4.5-billion-year unanswered ticket are four concrete, recognisable
// complaints in one breath, and the landlord frame gives the whole line
// a single sharp turn. "Ends after 80 years" sharpens revision 1's
// "is 80 years": the trial does not just last, it expires — on you.
const ENTRY = "One star. Free trial ends after 80 years, the sun gives you cancer, the water is undrinkable, and the landlord hasn't answered a ticket in 4.5 billion years.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Count code
// points (the gate counts characters), reject control characters, and
// log the byte count too — ties go to the smaller text, so bytes matter.
const entryChars = [...ENTRY].length;
const entryBytes = Buffer.byteLength(ENTRY, 'utf8');
if (entryChars < 1 || entryChars > 159 || !ENTRY.trim() || ENTRY.includes('\n') || /[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error(`entry is ${entryChars} characters, cap is 159`);
}
// The exact-tie rule counts bytes, so bound the bytes too, and keep the
// entry pure printable ASCII so bytes always equal characters.
if (entryBytes > 159) {
  throw new Error(`entry is ${entryBytes} bytes, cap is 159`);
}
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
const written = readFileSync(target);
if (written.length !== entryBytes || !written.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${entryChars} chars, ${entryBytes} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);

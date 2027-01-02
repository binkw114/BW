/**
 * Zero-dependency CSV parser, validator, and formula-safe exporter for school rosters.
 * Expected headers (case-insensitive): Student, Grade, Bus, Stop, Parent, Phone, RegNo
 */

const MAX_IMPORT_ROWS = 500;

export function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function normalizeSchoolCode(code) {
  return String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
}

/**
 * Neutralize spreadsheet formula injection (=, @, tab, CR, or non-phone +/-) before CSV quoting.
 */
export function escapeCsvCell(value) {
  let str = String(value ?? '');
  const isPhone = /^\+[0-9\s()-]{6,20}$/.test(str.trim());
  if (/^[=@\t\r]/.test(str) || (!isPhone && /^[+-]/.test(str))) {
    str = `'${str}`;
  }
  return `"${str.replaceAll('"', '""')}"`;
}

export function parseRosterCsv(csvText, schoolId = 'school-dps-dwk') {
  const rawLines = String(csvText || '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length < 2) {
    return { students: [], errors: ['CSV must include a header row and at least one student row.'] };
  }

  const headers = parseCsvLine(rawLines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const col = (...names) => headers.findIndex((h) => names.includes(h));

  const nameIdx = col('student', 'name', 'studentname', 'fullname');
  const gradeIdx = col('grade', 'class', 'section');
  const busIdx = col('bus', 'busnumber', 'busid', 'buscode');
  const stopIdx = col('stop', 'pickupstop', 'stopname');
  const parentIdx = col('parent', 'guardian', 'parentname', 'guardianname');
  const phoneIdx = col('phone', 'guardianphone', 'parentphone', 'mobile');
  const regIdx = col('regno', 'studentcode', 'accesskey', 'id');

  if (nameIdx === -1) {
    return { students: [], errors: ['Missing required "Student" (or "Name") column in CSV header.'] };
  }

  const students = [];
  const errors = [];
  const seenIds = new Set();
  const batchSuffix = Date.now().toString(36).slice(-4);
  const limit = Math.min(rawLines.length - 1, MAX_IMPORT_ROWS);

  if (rawLines.length - 1 > MAX_IMPORT_ROWS) {
    errors.push(`Only the first ${MAX_IMPORT_ROWS} rows were parsed (file had ${rawLines.length - 1}).`);
  }

  for (let r = 1; r <= limit; r++) {
    const vals = parseCsvLine(rawLines[r]);
    const name = vals[nameIdx] || '';
    if (!name) {
      errors.push(`Row ${r + 1}: missing student name.`);
      continue;
    }

    const rawBus = (busIdx >= 0 && vals[busIdx]) || 'Bus 04';
    const busMatch = rawBus.match(/\d+/);
    const busNumPadded = busMatch ? busMatch[0].padStart(2, '0') : '04';
    const busId = rawBus.toLowerCase().startsWith('bus-') ? rawBus.toLowerCase() : `bus-${busNumPadded}`;
    const busNumber = rawBus.toLowerCase().startsWith('bus ') ? rawBus : `Bus ${busNumPadded}`;

    const regNo = (regIdx >= 0 && vals[regIdx]) || `STU-${batchSuffix}-${r}`;
    const safeId = regNo.toLowerCase().replace(/[^a-z0-9_-]/g, '') || `stu-${batchSuffix}-${r}`;

    if (seenIds.has(safeId)) {
      errors.push(`Row ${r + 1}: duplicate RegNo "${regNo}" skipped.`);
      continue;
    }
    seenIds.add(safeId);

    students.push({
      id: safeId,
      accessKey: regNo.toUpperCase(),
      schoolId,
      name,
      grade: (gradeIdx >= 0 && vals[gradeIdx]) || 'Grade 1-A',
      busId,
      busNumber,
      routeName: `Route ${parseInt(busNumPadded, 10) || 4}`,
      stopId: 'stop-01',
      stopName: (stopIdx >= 0 && vals[stopIdx]) || 'Main Gate Stop',
      parentName: (parentIdx >= 0 && vals[parentIdx]) || 'Guardian',
      parentPhone: (phoneIdx >= 0 && vals[phoneIdx]) || '+91 98100 00000',
      status: 'NOT_BOARDED',
      boardedAt: null
    });
  }

  return { students, errors };
}

export const SAMPLE_ROSTER_CSV = [
  'Student,Grade,Bus,Stop,Parent,Phone,RegNo',
  'Riya Sharma,Grade 4-A,Bus 04,Dwarka Sector 11,Anil Sharma,+91 98111 22334,STU-4011',
  'Devansh Verma,Grade 6-B,Bus 12,Sector 12 Market,Neha Verma,+91 98111 55667,STU-4012'
].join('\n');

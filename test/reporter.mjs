/**
 * Test reporter for `npm test` and `npm run test:coverage`.
 *
 * Like Node's "spec" reporter, but a `todo` test (a known bug of the
 * library, not fixed yet) is shown on one line: its expected failure is not
 * printed as an error. Real failures are printed in full, after the tree.
 */
import {inspect} from 'node:util';

const COLORS = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (COLORS ? `\x1b[${code}m${text}\x1b[0m` : text);
const green = (text) => paint(32, text);
const red = (text) => paint(31, text);
const yellow = (text) => paint(33, text);
const grey = (text) => paint(90, text);

function todoLabel(todo) {
  return typeof todo === 'string' ? todo : 'todo';
}

function percent(value) {
  return value.toFixed(2).padStart(6);
}

function coverageTable(summary) {
  const root = summary.workingDirectory + '/';
  const rows = summary.files.map((file) => [
    file.path.startsWith(root) ? file.path.slice(root.length) : file.path,
    file.coveredLinePercent, file.coveredBranchPercent, file.coveredFunctionPercent
  ]);
  const width = Math.max(...rows.map(([path]) => path.length), 'all files'.length);
  const line = (path, lines, branches, functions) =>
    `  ${path.padEnd(width)} | ${percent(lines)} | ${percent(branches).padStart(8)} | ${percent(functions)}`;
  const totals = summary.totals;
  return [
    '',
    'Coverage (dist/esm)',
    `  ${'file'.padEnd(width)} | line % | branch % | funcs %`,
    ...rows.map((row) => line(...row)),
    `  ${'-'.repeat(width)}`,
    line('all files', totals.coveredLinePercent, totals.coveredBranchPercent, totals.coveredFunctionPercent),
  ].join('\n') + '\n';
}

export default async function* reporter(source) {
  const failures = [];
  const counts = {pass: 0, fail: 0, todo: 0, skip: 0};
  let coverage = '';

  for await (const event of source) {
    const data = event.data;
    if (event.type === 'test:pass' || event.type === 'test:fail') {
      const indent = '  '.repeat(data.nesting);
      if (data.details.type === 'suite') {
        if (event.type === 'test:fail' && data.details.error?.failureType !== 'subtestsFailed') {
          failures.push(data);
        }
        continue;
      }
      if (data.todo !== undefined) {
        counts.todo++;
        const state = event.type === 'test:pass' ? 'passes now: remove `todo`' : 'expected failure';
        yield `${indent}${yellow('⚠')} ${data.name} ${grey(`# ${todoLabel(data.todo)} (${state})`)}\n`;
      } else if (data.skip !== undefined) {
        counts.skip++;
        yield `${indent}${grey(`- ${data.name} # skip`)}\n`;
      } else if (event.type === 'test:pass') {
        counts.pass++;
        yield `${indent}${green('✔')} ${data.name}\n`;
      } else {
        counts.fail++;
        failures.push(data);
        yield `${indent}${red('✖')} ${data.name}\n`;
      }
    } else if (event.type === 'test:start' && data.nesting === 0) {
      yield `\n${data.name}\n`;
    } else if (event.type === 'test:coverage') {
      coverage = coverageTable(data.summary);
    } else if (event.type === 'test:diagnostic' && /threshold/.test(data.message)) {
      yield red(`${data.message}\n`);
    } else if (event.type === 'test:stderr' || event.type === 'test:stdout') {
      yield data.message;
    }
  }

  for (const failure of failures) {
    yield red(`\n✖ ${failure.name} (${failure.file}:${failure.line})\n`);
    const error = failure.details.error;
    yield `${inspect(error?.cause ?? error, {colors: COLORS, depth: 4})}\n`;
  }

  yield coverage;
  const summary = [
    green(`${counts.pass} passed`),
    counts.fail ? red(`${counts.fail} failed`) : `${counts.fail} failed`,
    yellow(`${counts.todo} todo (known bugs)`),
  ];
  if (counts.skip) summary.push(`${counts.skip} skipped`);
  yield `\n${summary.join(', ')}\n`;
}

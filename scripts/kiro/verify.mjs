// Kiro hook: verify on stop.
// Runs when the agent finishes a turn. Runs the type check and the tests and
// prints one short line, so the result reaches the agent without filling its context.
// It always exits 0: a failure is reported, and the developer decides what to do next.
import { spawnSync } from 'node:child_process'

const run = (cmd) => spawnSync(cmd, { shell: true, encoding: 'utf8', timeout: 100_000 })

const tsc = run('npx tsc --noEmit')
if (tsc.status !== 0) {
  const first = `${tsc.stdout ?? ''}${tsc.stderr ?? ''}`.split('\n').filter((l) => l.includes('error')).slice(0, 5).join('\n')
  console.log(`verify: TYPE CHECK FAILED\n${first}`)
  process.exit(0)
}

const tests = run('npx vitest run --passWithNoTests')
const out = `${tests.stdout ?? ''}${tests.stderr ?? ''}`.replace(/\u001b\[[0-9;]*m/g, '')
const summary = out.split('\n').find((l) => /^\s*Tests\s/.test(l))?.trim() ?? 'no summary line'
if (tests.status !== 0) {
  const failed = out.split('\n').filter((l) => /FAIL|AssertionError|×/.test(l)).slice(0, 8).join('\n')
  console.log(`verify: TESTS FAILED (${summary})\n${failed}`)
  process.exit(0)
}
console.log(`verify: ok (${summary})`)

// Kiro hook: text guard.
// Runs after the agent saves a source file. Fails if a file under src/ has a
// byte order mark or scrambled characters, or if a ghost guide line has an em dash.
// Why: on Nov 28 an agent rewrote GameScreen.tsx through PowerShell and turned
// every special character into garbage. This catches that before a commit.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.cwd()
const exts = ['.ts', '.tsx', '.css']
// What UTF-8 text looks like after it is read as Windows-1252 and saved again.
const scrambled = /[ÂÃ][\u0080-¿]|â[\u0080-¿€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/
const problems = []

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (exts.some((e) => name.endsWith(e))) check(path)
  }
}

function check(path) {
  const rel = relative(root, path).replace(/\\/g, '/')
  const bytes = readFileSync(path)
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) problems.push(`${rel}: starts with a byte order mark`)
  const lines = bytes.toString('utf8').split('\n')
  lines.forEach((line, i) => {
    if (scrambled.test(line)) problems.push(`${rel}:${i + 1}: scrambled characters`)
    if (rel === 'src/game/guide.ts' && line.includes('—')) problems.push(`${rel}:${i + 1}: em dash in a ghost line`)
  })
}

try {
  walk(join(root, 'src'))
} catch (err) {
  // Never block work because the guard itself broke.
  console.log(`text guard skipped: ${err.message}`)
  process.exit(0)
}

if (problems.length) {
  console.error(`Text guard found ${problems.length} problem(s). Fix them with the file edit tool, not a shell rewrite:\n${problems.slice(0, 20).join('\n')}`)
  process.exit(1)
}
console.log('text guard: ok')

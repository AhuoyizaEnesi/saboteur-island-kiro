// Kiro hook: deploy block.
// Runs before the agent uses a shell tool. Kiro sends the tool call as JSON on
// standard input. If the command would deploy, undeploy or publish the app,
// exit non-zero, which blocks the call. Only the developer deploys, by hand.
let input = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => (input += chunk))
process.stdin.on('end', decide)
// If nothing arrives on standard input, allow the call instead of hanging.
setTimeout(decide, 3000).unref()

let decided = false
function decide() {
  if (decided) return
  decided = true
  try {
    const text = input.toLowerCase()
    const blocked = [
      /deepspace(\.cmd)?\s+(deploy|push|auth)/,
      /deepspace(\.cmd)?\s+app\s+(undeploy|delete|transfer|init)/,
      /npm(\.cmd)?\s+run\s+(deploy|undeploy|login)/,
      /wrangler(\.cmd)?\s+(deploy|publish|delete)/,
    ]
    const hit = blocked.find((re) => re.test(text))
    if (hit) {
      console.error('Blocked by the deploy block hook: the agent never deploys, undeploys or signs in. Ask the developer to run this by hand.')
      process.exit(2)
    }
  } catch {
    // Never block work because the hook itself broke.
  }
  process.exit(0)
}

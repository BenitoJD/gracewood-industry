import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { runDailyAgent } from '../agent'

/**
 * Manual / cron CLI runner for the content agent (two slots per day: 06:00 & 18:00 IST):
 *   npm run agent:daily                  # real run (auto-publishes by default; needs AGENT_LLM_API_KEY, etc.)
 *   npm run agent:daily -- --mock        # hermetic local sample run (no network/keys)
 *   npm run agent:daily -- --force       # create another post even if this slot already ran
 *   npm run agent:daily -- --slot morning # target the most recent morning/evening occurrence
 */
async function main() {
  const args = process.argv.slice(2)
  const mock = args.includes('--mock') || process.env.AGENT_MOCK === '1'
  const force = args.includes('--force')
  const slotIndex = args.indexOf('--slot')
  const slotArg = slotIndex >= 0 ? args[slotIndex + 1] : undefined
  const slot = slotArg === 'morning' || slotArg === 'evening' ? slotArg : undefined
  const payload = await getPayload({ config })
  const result = await runDailyAgent({ payload, mock, force, slot })
  console.log(JSON.stringify(result, null, 2))
  if (result.status === 'created') {
    const published = 'published' in result ? Boolean(result.published) : false
    if (published) {
      console.log(`\nPublished: ${result.publicUrl}`)
      console.log(`Edit in admin: ${result.adminUrl}`)
    } else {
      console.log(`\nSaved as draft for review in admin: ${result.adminUrl}`)
    }
  }
  process.exit(0)
}

main().catch((error) => {
  console.error('[agent:daily] failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})

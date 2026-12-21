import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { runDailyAgent } from '../agent'

/**
 * Manual / cron CLI runner for the daily content agent:
 *   npm run agent:daily                 # real run (needs AGENT_LLM_API_KEY, etc.)
 *   npm run agent:daily -- --mock       # hermetic local demo draft (no network/keys)
 *   npm run agent:daily -- --force      # create another draft even if one exists today
 */
async function main() {
  const args = new Set(process.argv.slice(2))
  const mock = args.has('--mock') || process.env.AGENT_MOCK === '1'
  const force = args.has('--force')
  const payload = await getPayload({ config })
  const result = await runDailyAgent({ payload, mock, force })
  console.log(JSON.stringify(result, null, 2))
  if (result.status === 'created') {
    console.log(`\nReview and publish in admin: ${result.adminUrl}`)
  }
  process.exit(0)
}

main().catch((error) => {
  console.error('[agent:daily] failed:', error instanceof Error ? error.message : error)
  process.exit(1)
})

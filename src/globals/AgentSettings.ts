import type { GlobalConfig } from 'payload'
import { isAdminOrEditor } from '../access'
import { AGENT_PROVIDERS, agentProviderOptions } from '../agent/providers'
import { encryptSecret, isEncryptedSecret } from '../agent/secrets'

const providerDefaults = AGENT_PROVIDERS.filter((provider) => provider.defaultModel)
  .map((provider) => `${provider.label}: ${provider.defaultModel}`)
  .join(' · ')

/**
 * Admin-managed LLM provider credentials for the daily content agent.
 * The saved API key is encrypted at rest with PAYLOAD_SECRET. When no key/custom URL is
 * saved here, the agent falls back to AGENT_LLM_* environment variables.
 */
export const AgentSettings: GlobalConfig = {
  slug: 'agent-settings',
  label: 'AI Agent Settings',
  admin: {
    group: 'Settings',
    description:
      'Choose the LLM provider for the Nagercoil-focused twice-daily content agent and paste your own API key. Posts auto-publish by default (set AGENT_AUTO_PUBLISH=false in the environment to save drafts instead). Keys are encrypted at rest and never shown again. Leave the key blank to keep using the AGENT_LLM_* environment variables. OpenCode Go keys: opencode.ai/console · Command Code GOAT/Pro/Max keys: commandcode.ai/settings/keys',
  },
  access: {
    read: isAdminOrEditor,
    update: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        const next = { ...(data as unknown as Record<string, unknown>) }

        if (next.clearApiKey) {
          next.apiKey = ''
          next.clearApiKey = false
        } else if (typeof next.apiKey === 'string') {
          const trimmed = next.apiKey.trim()
          if (!trimmed) next.apiKey = ''
          else if (!isEncryptedSecret(trimmed)) next.apiKey = encryptSecret(trimmed)
          else next.apiKey = trimmed
        }

        if (next.clearTinyfishApiKey) {
          next.tinyfishApiKey = ''
          next.clearTinyfishApiKey = false
        } else if (typeof next.tinyfishApiKey === 'string') {
          const trimmedTiny = next.tinyfishApiKey.trim()
          if (!trimmedTiny) next.tinyfishApiKey = ''
          else if (!isEncryptedSecret(trimmedTiny)) next.tinyfishApiKey = encryptSecret(trimmedTiny)
          else next.tinyfishApiKey = trimmedTiny
        }

        if (typeof next.customBaseUrl === 'string') {
          const baseUrl = next.customBaseUrl.trim().replace(/\/+$/, '')
          next.customBaseUrl = baseUrl || null
        }

        if (typeof next.model === 'string') {
          next.model = next.model.trim() || null
        }

        return next as typeof data
      },
    ],
  },
  fields: [
    {
      name: 'provider',
      type: 'select',
      label: 'LLM provider',
      required: true,
      defaultValue: 'opencode-go',
      options: agentProviderOptions(),
      admin: {
        description:
          'Pick where the agent sends your prompts. Command Code requires a GOAT, Pro or Max plan (the $1 Go plan has no Provider API access).',
      },
    },
    {
      name: 'apiKey',
      type: 'text',
      label: 'API key',
      admin: {
        components: {
          Field: '@/components/admin/ApiKeyField#ApiKeyField',
        },
        description:
          'Paste your own provider API key. It is encrypted at rest. Leave it untouched to keep the saved key.',
        autoComplete: 'off',
      },
    },
    {
      name: 'tinyfishApiKey',
      type: 'text',
      label: 'TinyFish API key (free web search + image search)',
      admin: {
        components: {
          Field: '@/components/admin/ApiKeyField#ApiKeyField',
        },
        description:
          'Optional free Hobby-plan key from agent.tinyfish.ai/api-keys. Enables TinyFish TinySearch for research and free stock-photo search (Pexels, Pixabay, Unsplash) for article images. Encrypted at rest; leave untouched to keep the saved key.',
        autoComplete: 'off',
      },
    },
    {
      name: 'clearTinyfishApiKey',
      type: 'checkbox',
      label: 'Remove saved TinyFish key on save',
      defaultValue: false,
      admin: {
        condition: (data) => Boolean(data?.tinyfishApiKey),
        description: 'Check and save to delete the stored TinyFish key.',
      },
    },
    {
      name: 'customBaseUrl',
      type: 'text',
      label: 'OpenAI-compatible base URL',
      admin: {
        condition: (data) => data?.provider === 'custom',
        description: 'Used only for “Other OpenAI-compatible endpoint”, e.g. https://api.openai.com/v1 or a local Ollama URL (http://localhost:11434/v1).',
        placeholder: 'https://api.openai.com/v1',
      },
    },
    {
      name: 'model',
      type: 'text',
      label: 'Model',
      admin: {
        description: `Optional model ID override. Leave blank for the provider default (${providerDefaults}). Custom endpoints fall back to AGENT_LLM_MODEL.`,
        placeholder: 'Leave blank for provider default',
      },
    },
    {
      name: 'clearApiKey',
      type: 'checkbox',
      label: 'Remove saved API key on save',
      defaultValue: false,
      admin: {
        condition: (data) => Boolean(data?.apiKey),
        description: 'Check and save to delete the encrypted key and revert to the AGENT_LLM_* environment variables.',
      },
    },
  ],
}

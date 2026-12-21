'use client'

import React, { useState, type ChangeEvent } from 'react'
import { TextInput, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

/**
 * Password-style input for the LLM API key. The encrypted value lives in the form state
 * so saving without typing keeps the stored key; typing a new value replaces it. The
 * plaintext key is sent once to the server and encrypted in the beforeChange hook.
 */
export const ApiKeyField: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { value, setValue, showError } = useField<string>({ path: path ?? 'apiKey' })
  const [draft, setDraft] = useState('')
  const configured = typeof value === 'string' && value.length > 0
  const label = typeof field.label === 'string' ? field.label : 'API key'
  // The server returns the encrypted blob after saving; never render it in the input.
  const displayValue = typeof value === 'string' && value.startsWith('enc:v1:') ? '' : draft

  return (
    <div>
      <TextInput
        path={path ?? 'apiKey'}
        label={label}
        description={field.admin?.description}
        placeholder={configured ? '•••••••••••••••• saved, type a new key to replace it' : 'Paste your API key'}
        value={displayValue}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const next = event.target.value
          setDraft(next)
          setValue(next)
        }}
        readOnly={readOnly}
        showError={showError}
        required={Boolean(field.required)}
        htmlAttributes={{ type: 'password', autoComplete: 'new-password' } as never}
      />
      {configured && !displayValue ? (
        <p style={{ fontSize: '0.8rem', marginTop: '0.4rem', opacity: 0.75 }}>
          A key is saved (encrypted). The agent uses it for the selected provider.
        </p>
      ) : null}
    </div>
  )
}

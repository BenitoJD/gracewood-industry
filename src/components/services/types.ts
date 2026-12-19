export type ServiceCta = {
  label: string
  modalTitle: string
  subtitle?: string
  interestLabel?: string
  source?: 'contact' | 'other'
  snapshot?: Record<string, unknown>
}

export type DesignStep = {
  label: string
  lines: readonly [string, string]
  description: string
}

export const DESIGN_STEPS: DesignStep[] = [
  {
    label: 'Talk to our Interior Designer & Get an Estimate',
    lines: ['Talk to our Interior Designer', '& Get an Estimate'],
    description:
      'Share your rooms, budget and timeline with our interior designer. Free consultation at home, at our Nagercoil centre or over WhatsApp, followed by a clear estimate.',
  },
  {
    label: 'Detailed Drawing and Approval',
    lines: ['Detailed Drawing', 'and Approval'],
    description:
      'Site measurement, detailed layouts, 3D views, material selection and a transparent itemised quote. Nothing is cut until you approve.',
  },
  {
    label: 'Production at Own Factories',
    lines: ['Production at', 'Own Factories'],
    description:
      'CAD drawings go straight to our own factory for CNC cutting, cold-press lamination, nesting, edge banding and side boring to 0.1 mm precision.',
  },
  {
    label: 'Material Delivery & Execution',
    lines: ['Material Delivery', '& Execution'],
    description:
      'Factory-finished modules are delivered on schedule and fitted by our trained in-house assembly team, with daily clean-up and alignment checks.',
  },
  {
    label: 'On Time Project Hand Over',
    lines: ['On Time Project', 'Hand Over'],
    description:
      'Final walkthrough with a signed handover checklist, warranty documents and care guide, plus lifetime service support from the same team.',
  },
]

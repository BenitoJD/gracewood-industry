export type DesignStep = {
  label: string
  lines: readonly [string, string]
  description: string
}

export const DESIGN_STEPS: DesignStep[] = [
  {
    label: 'Send cut list / DXF & job details',
    lines: ['Send cut list / DXF', '& job details'],
    description:
      'Send your cut list, DXF/DWG or PDF drawings, board thickness, edge-tape details and quantity by WhatsApp or at our counter. We confirm the scope, the material option and the batch before anything is cut.',
  },
  {
    label: 'File check, nesting & written quote',
    lines: ['File check, nesting', '& written quote'],
    description:
      'We check finished versus cut sizes, edge-band allowances, grain direction and boring patterns, prepare a nesting layout and share a written quote. Nothing is cut until you approve the scope.',
  },
  {
    label: 'Press, nest, band & bore in-house',
    lines: ['Press, nest, band', '& bore in-house'],
    description:
      'Cold press lamination, CNC nesting and cutting, edge banding and side boring run on our own machines in Chettikulam to 0.1 mm CNC positioning accuracy.',
  },
  {
    label: 'First-piece check, labelling & packing',
    lines: ['First-piece check,', 'labelling & packing'],
    description:
      'We run a first-article check against your approved cut list, then label every panel with part name, size and batch and pack them bundle-wise for safe transport.',
  },
  {
    label: 'Pickup at Nagercoil or delivery',
    lines: ['Pickup at Nagercoil', 'or delivery'],
    description:
      'Collect your labelled panels from our Chettikulam factory, or we arrange delivery and Porter at actuals across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram.',
  },
]

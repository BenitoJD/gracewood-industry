export type FaqEntry = { question: string; answer: string }

export type ReferralStep = { num: string; title: string; body: string }

export const REFERRAL_STEPS: ReferralStep[] = [
  {
    num: '01',
    title: 'REFER',
    body: 'Know a carpenter, kitchen or wardrobe studio, designer, builder or furniture maker with a panel batch? Share their business name and contact details with us, with their consent.',
  },
  {
    num: '02',
    title: 'CONNECT',
    body: 'Our production team contacts your trade partner, reviews their cut list or drawings and explains how CNC panel job work runs at our Nagercoil factory.',
  },
  {
    num: '03',
    title: 'CONFIRM',
    body: 'Once their first batch is approved and machined, your partner reward becomes applicable, or you can discuss ongoing volume terms for regular batches.',
  },
  {
    num: '04',
    title: 'REWARD',
    body: 'Receive a thank-you reward as approved by our team, as a token of appreciation for sharing a trade contact who sends job work our way.',
  },
]

export const REFERRAL_FAQS: FaqEntry[] = [
  {
    question: 'Who can participate in the Trade Partner Programme?',
    answer:
      'This is a trade-only programme. Carpenters, modular kitchen and wardrobe studios, interior designers, architects, builders, furniture makers and fit-out contractors can refer fellow trade contacts or work with us directly. Homeowners are not part of this programme; Gracewood does not design or finish interiors, and offers factory assembling and on-site installation at listed rates.',
  },
  {
    question: 'How many trade partners can I refer?',
    answer:
      'There is no limit on the number of genuine trade contacts you can refer. Every trade referral with a real cut list, drawing or panel batch is welcome.',
  },
  {
    question: 'Is the Trade Partner Programme valid for a limited time?',
    answer:
      'The programme has no end date. Partner terms may be updated from time to time; the terms shared in writing at the time of your referral will apply.',
  },
  {
    question: 'When will my partner reward be arranged?',
    answer:
      'Partner rewards are processed after the referred batch is confirmed, machined and dispatched. Our team will contact you to arrange your thank-you reward or discuss volume rates for regular batches.',
  },
]

export const REFERRAL_DISCLAIMER =
  '*Partner rewards are subject to the referred trade batch being confirmed and machined. Reward amounts and partner terms are confirmed in writing, with the referred trade partner’s consent. Trade-only: Gracewood machines panels, with factory assembling and on-site installation available at listed rates; design and finishing are not included.'

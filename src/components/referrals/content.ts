export type FaqEntry = { question: string; answer: string }

export type ReferralStep = { num: string; title: string; body: string }

export const REFERRAL_STEPS: ReferralStep[] = [
  {
    num: '01',
    title: 'REFER',
    body: 'Know someone planning their interiors? Share their name and contact details with us, with their consent.',
  },
  {
    num: '02',
    title: 'CONNECT',
    body: 'Our client relations team will contact your referral, understand their requirements and guide them through the next steps.',
  },
  {
    num: '03',
    title: 'CONFIRM',
    body: 'Once the referred project is confirmed and booked, your referral reward becomes applicable.',
  },
  {
    num: '04',
    title: 'REWARD',
    body: 'Receive a thank-you reward as approved by our team, as a token of appreciation for your referral.',
  },
]

export const REFERRAL_FAQS: FaqEntry[] = [
  {
    question: 'Who can participate in the referral programme?',
    answer:
      'Anyone can refer: existing Gracewood clients, friends, family, colleagues, architects and builders. If you know someone planning their home interiors, you can introduce them to us.',
  },
  {
    question: 'How many people can I refer?',
    answer:
      'There is no limit on the number of friends, family members or colleagues you can refer. Every genuine referral is welcome.',
  },
  {
    question: 'Is the referral programme valid for a limited time?',
    answer:
      'The Gracewood referral programme has no end date. Terms may be updated from time to time; the terms shared in writing at the time of your referral will apply.',
  },
  {
    question: 'When will I receive my reward?',
    answer:
      'Referral rewards are processed after the referred project is confirmed and the booking advance is received. Our team will contact you to arrange your thank-you reward.',
  },
]

export const REFERRAL_DISCLAIMER =
  '*Referral rewards are subject to the referred project being confirmed and booked. Reward amounts and partner terms are confirmed in writing, with the client’s consent.'

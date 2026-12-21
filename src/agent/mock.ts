import type { AgentServices } from './types'

/** Hermetic mock services for `AGENT_MOCK=1` local runs and demos (no network, no images). */
export function createMockServices(): AgentServices {
  const plan = {
    topic: 'Preparing a cut list for CNC panel job work',
    angle: 'How finished sizes, edge-band allowances and grain notes on a cut list prevent rework at the CNC machine',
    whyNow: 'Kitchen and wardrobe studios are sending more batches to trade CNC job-work shops, and a clear cut list keeps quotes and first-article checks fast.',
    keywords: ['CNC job work cut list', 'edge band allowance', 'panel processing Nagercoil', 'CNC nesting'],
    imageQueries: ['CNC nesting machine cutting plywood panels', 'labelled panel stack in a job-work workshop'],
    sourceUrls: ['https://example.com/guides/cnc-cut-lists', 'https://example.com/guides/edge-band-allowance'],
  }

  const article = {
    title: 'How a Clean Cut List Cuts CNC Job-Work Rework',
    slug: 'clean-cut-list-cnc-job-work-rework',
    excerpt:
      'What a CNC job-work cut list needs: finished sizes, edge-band allowances, grain direction, boring notes and file formats that keep a panel batch moving.',
    quickAnswer:
      'A clean cut list gives every panel a part name, finished size, quantity, material, laminate, edge-band sides and boring notes, with cut size calculated for the edge band. Send it as DXF, DWG, PDF or Excel so the job-work shop can check the file, nest the sheets and return labelled panels.',
    keyTakeaways: [
      'List finished sizes clearly and note which edges get 0.8, 1 or 2 mm edge tape.',
      'Mark grain direction and laminate face for every visible panel.',
      'Group parts by sheet material and thickness so nesting and sheet counts stay clear.',
      'Add a first-article check before the full batch is pressed, edged and bored.',
    ],
    categorySlug: 'materials-files',
    heroImageQuery: 'CNC nesting machine cutting plywood panels',
    inlineImageQuery: 'labelled panel stack in a job-work workshop',
    inlineImageCaption: 'Labelled panels wait for packing after cutting and edge banding.',
    seoTitle: 'How to Prepare a Cut List for CNC Job Work',
    seoDescription:
      'A practical guide to cut-list columns, cut versus finished sizes, edge-band allowances, grain direction and boring notes for CNC panel job work.',
    blocks: [
      {
        type: 'paragraph',
        text: 'The nesting machine stops for many reasons, but one of the most common is simple: the cut list said 596 mm, the finished panel needed 600 mm, and nobody wrote down the edge tape. By the time the banding stack reaches the bench, the batch needs a second cut.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Start with finished sizes, then subtract the edge band',
      },
      {
        type: 'paragraph',
        text: 'Write the finished size you need after edge banding, then mark which edges get tape and whether it is 0.8 mm, 1 mm or 2 mm. An edge band adds thickness on each taped side, so cut sizes must be calculated before nesting. Clear part names and quantities keep the labels matched to your assembly list.',
      },
      {
        type: 'list',
        style: 'bullet',
        items: [
          'Give every part a name, quantity, material and thickness.',
          'Mark edge-band sides and tape thickness on the drawing or list.',
          'Note grain direction, laminate face and any boring pattern.',
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        heading: 'Send a sample cut list with the file',
        body: 'A DXF or DWG plus an Excel or PDF cutting list helps the job-work shop check part names, panel sizes and sheet counts before sending a written quote.',
      },
      {
        type: 'quote',
        quote: 'Your cut list in, labelled panels out. The cleaner the list, the fewer surprises at the machine.',
        attribution: 'Gracewood Production Team',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Files and first-article checks',
      },
      {
        type: 'paragraph',
        text: 'DXF, DWG, PDF and Excel are all workable when they agree with each other. Ask for a nesting layout and first-article check on the trial panel before the full batch goes through cold press lamination, edge banding and side boring. Gracewood machines customer-supplied boards or quotes material separately; factory assembling and on-site installation are available at listed rates, while design and finishing stay with your team.',
      },
      {
        type: 'ctaBanner',
        heading: 'Have a cut list ready for machining?',
        body: 'Send your cut list or DXF for a file check, nesting review and written job-work quote.',
        buttonLabel: 'Send your cut list',
        buttonHref: '/contact',
      },
    ],
    sourceUrls: ['https://example.com/guides/cnc-cut-lists', 'https://example.com/guides/edge-band-allowance'],
  }

  return {
    model: 'mock',
    research: {
      async collect() {
        return {
          signals: [
            {
              title: 'Clean cut lists speed up CNC panel job work',
              url: 'https://example.com/guides/cnc-cut-lists',
              source: 'Example Guides',
              snippet: 'Trade shops report fewer rework batches when finished sizes, edge-band allowances and grain direction are clearly marked.',
              kind: 'search',
            },
            {
              title: 'Why edge-band allowance matters for nesting',
              url: 'https://example.com/guides/edge-band-allowance',
              source: 'Example Guides',
              snippet: 'Edge tape adds thickness per side, so cut sizes must allow for 0.8 mm, 1 mm or 2 mm banding before nesting.',
              kind: 'search',
            },
          ],
          articles: [
            {
              title: 'Clean cut lists speed up CNC panel job work',
              url: 'https://example.com/guides/cnc-cut-lists',
              source: 'Example Guides',
              text: 'Carpenters and kitchen studios sending cut lists to trade CNC job-work shops should include part names, quantities, material, thickness, finished sizes, edge-band sides, grain direction and boring notes so nesting and quoting stay accurate.',
            },
          ],
        }
      },
    },
    llm: {
      async generate(request) {
        if (request.step === 'plan') return JSON.stringify(plan)
        return JSON.stringify(article)
      },
    },
    images: {
      async findImage() {
        return null
      },
    },
  }
}

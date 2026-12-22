/** Shared D'LIFE form tokens (see docs/parity-v2/15-modals-forms-interactions.md). */

export const DEFAULT_ENQUIRY_SUBTITLE =
  'Please fill out the enquiry below and we will get back to you as soon as possible.'

/** D'LIFE modal backdrop: rgba(54,54,54,.8). */
export const DL_BACKDROP_CLASS = 'bg-[rgba(54,54,54,0.8)]'

/** D'LIFE `.form-control` token: 50px tall, 5px radius, #6e665c border, 10/20 padding, purple focus border only. */
export const DL_FIELD_CLASS =
  'h-[50px] w-full rounded-[5px] border border-[#6e665c] bg-white px-5 py-[10px] text-[15px] leading-[1.5] text-[#263948] placeholder:text-[#6e665c] transition-colors duration-300 focus:border-[#5a3522] focus:outline-none'

/** Unified inline/modal error banner token. */
export const DL_ERROR_CLASS =
  'rounded-[4px] bg-[#dc3545]/10 px-3 py-2 text-[13px] font-medium leading-[1.4] text-[#b02a37]'

/** D'LIFE modal subtitle: 15/22 mobile, 15/26 576+, 16/26 992+, black, justified, mb 30. */
export const DL_SUBTITLE_CLASS =
  'mb-[30px] text-justify text-[15px] leading-[22px] text-black min-[576px]:leading-[26px] min-[992px]:text-[16px]'

/** Full-width purple D'LIFE `.MainBtn` submit: 38px/r5/12px mobile, 45px/r8/15px 576+. */
export const DL_SUBMIT_FULL_CLASS =
  'dl-btn-main btn-sweep [--sweep-color:#7a5235] h-[38px] w-full rounded-[5px] text-[12px] hover:text-white min-[576px]:h-[45px] min-[576px]:rounded-[8px] min-[576px]:text-[15px] min-[1681px]:h-[45px] min-[1681px]:text-[15px] disabled:cursor-not-allowed disabled:opacity-70'

/** Modal submit with D'LIFE `.MainBtn` top spacing: 20 / 28 / 35 / 12 / 35. */
export const DL_MODAL_SUBMIT_CLASS = `${DL_SUBMIT_FULL_CLASS} mt-5 min-[576px]:mt-7 min-[992px]:mt-[35px] min-[1200px]:mt-3 min-[1551px]:mt-[35px]`

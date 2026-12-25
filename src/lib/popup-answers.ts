// Answers of the one-question site popup. Shared by the popup itself, the
// event allow-list and the reports, so the names can't drift apart.
export const POPUP_ANSWERS = [
  { key: 'plan', event: 'popup_answer_plan', label: 'Планують проєкт' },
  { key: 'ideas', event: 'popup_answer_ideas', label: 'Збирають ідеї' },
  { key: 'pro', event: 'popup_answer_pro', label: 'Дизайнери / архітектори' },
  { key: 'other', event: 'popup_answer_other', label: 'Інше' },
] as const;

export type PopupAnswer = (typeof POPUP_ANSWERS)[number];

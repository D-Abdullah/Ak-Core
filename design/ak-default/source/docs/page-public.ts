// Guidelines of the public pages: pricing, about, contact, article, blog, legal, search.
import type { Doc } from '../docs.ts';

export const FC: Record<string, string> = {
};

export const DOCS: Record<string, Doc> = {
  TemplatePricing: { what: "Pricing page: two questions lead to one plan with the amount paid today and after the trial, then the trial steps, the comparison and questions.", use: "A product with a few monthly or yearly plans.", avoid: "Price on request, or one price only.", variants: [["default", "Brand-neutral sample content."]], props: [["radios", "requests a month; monthly or yearly", "The answer follows them by CSS (:has), with no script."], ["amounts", "from the server", "The product formats every amount and the trial date."]], states: [["monthly / yearly", "The yearly answer names what is saved."]], role: "page", keyboard: "Arrow keys move inside each radio group.", sr: "The answer is a polite live region.", dos: ["State the total and the date of the first payment."], donts: ["Countdowns, invented crossed-out prices, a charge nobody agreed to."], cls: [".ak-shell", ".ak-pub", ".ak-pub-band", ".ak-pub-finder", ".ak-pub-answer"] },
};

// Guidelines of the checkout, call time, check-your-request, confirmation, system pages and the states page.
import type { Doc } from '../docs.ts';

export const FC: Record<string, string> = {
};

export const DOCS: Record<string, Doc> = {
  TemplateCheckout: { what: "Payment step of a request: the full amount first, then the receipt details and the frame of a payment provider. Our own fields never collect a card number.", use: "Any one-time payment inside a product.", avoid: "A free step; a form that would ask for card data itself.", variants: [["default", "Brand-neutral sample content; every figure is sample data."]], props: [["landmarks", "banner, main, contentinfo", "Skip link first, one h1."]], states: [["field error","The error is tied to its field on submit; typed data stays."],["paying","The button takes one press only; a line says to keep the page open."],["declined","Says that nothing was charged and lets the person pay again."],["unknown result","Says not to pay again and how the result arrives."],["paid","Leads to the confirmation."]], role: "page", keyboard: "Skip link, then the page in reading order.", sr: "One h1; the amount has its own heading; results are announced as alert or status.", dos: ["Show the whole amount before the button.","Keep the provider frame labelled as the provider's."], donts: ["Card fields of your own.","A button that can start a second payment."], cls: [".ak-txn-main",".ak-txn-pay",".ak-txn-provider",".ak-breakdown"] },
};

// Guidelines of the account pages: sign-in, onboarding, profile, settings, notifications.
import type { Doc } from '../docs.ts';

export const FC: Record<string, string> = {
};

export const DOCS: Record<string, Doc> = {
  TemplateSignIn: { what: "Sign-in of a product: email and password, a one-time code, and a link to set a new password.", use: "The door of the signed-in part of a product.", avoid: "Sign-up (the fields and the promises differ); a sign-in inside a dialog of a public page.", variants: [["default", "Form first; a dark panel with a drawing beside it on wide screens and under it on a phone."]], props: [["autocomplete", "username, current-password, one-time-code", "Password managers and the code from a message work."], [".ak-acc__sample", "remove in a product", "Says how to see the states in this sample."]], states: [["wrong password", "One message above the form for an unknown address and for a wrong password; the email stays."], ["wrong code", "The message is tied to the code field; a new code can be asked for."], ["new password", "The answer is the same whether an account uses the address or not."], ["field errors", "On submit, under each field; the first wrong field takes the focus."]], role: "page", keyboard: "Skip link first. Enter sends the form of the step. After a change of step the focus is on its heading.", sr: "One h1. Errors are alerts or are tied to their field.", dos: ["Keep one message for every failed sign-in.", "Offer the way back on every step."], donts: ["Saying that an address is or is not registered.", "Blocking paste in the password or code field."], cls: [".ak-acc", ".ak-acc__sign"] },
};

// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
 contactLink:"Contact ArcanaPair",paused:"PDF orders are currently unavailable.",sending:"Sending…",sent:"Message saved. Thank you.",failedSend:"Message not saved. Check your connection and try again.",reply:"Reply email",messageLabel:"Message",sendMessage:"Send message",
  couple:"Couple Matrix",february:"February",days28:"has 28 days", questions:"Which skill could you put to work today?|What have you noticed but not said aloud?|What needs time and care to grow?|Where would a clear boundary help?|Which rule still serves you?|What choice reflects your values?|What helps you stay on course?|Where could patience replace force?|What becomes clear in solitude?|Which change can you prepare for?|What would make the next decision fair?|What might you see from another angle?|What are you ready to leave behind?|Which two needs could you balance?|What habit feels hard to refuse?|Which assumption deserves a second look?|What gives you hope on difficult days?|What would help you check a hunch?|Which small success could you celebrate?|What would you choose differently now?|What would bring this chapter to a close?|Where is there room for an experiment?",
  day:"Day",month:"Month",year:"Year",birth:"Your birth date",other:"Second birth date",add:"Add a second date",remove:"Remove second date",draw:"Draw my chart",compare:"Compare charts",missing:"Enter your birth date",invalid:"Enter a real calendar date with a positive year.",example:"Example",use:"Try this example",undo:"Restore my dates",core:"Core Energy",shared:"Shared",money:"Money Line",love:"Love Line",tail:"Karmic Tail",signature:"ArcanaPair · arcanapair.com",download:"Download PNG",save:"Save PNG",share:"Share",failed:"Could not create the image. Try again.",fallback:"Use Save PNG or press and hold the image.",privateHint:"Your dates stay in this browser.",
  names:"The Magician|The High Priestess|The Empress|The Emperor|The Hierophant|The Lovers|The Chariot|Strength|The Hermit|Wheel of Fortune|Justice|The Hanged Man|Death|Temperance|The Devil|The Tower|The Star|The Moon|The Sun|Judgement|The World|The Fool",
  skip:"Skip to main content", chart:"Destiny matrix",points:"Point calculations",version:"Rules v1",value:"Value",source:"Source",sum:"Calculation",point:"Point",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}

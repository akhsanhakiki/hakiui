export const defaultCurrencies: readonly string[] = ["USD", "IDR", "EUR", "GBP", "JPY", "SGD"];
export const moneyInputPattern = "-?[0-9,]+([.][0-9]+)?";

export function formatMoneyInput(value: string | number) {
  const source = typeof value === "number"
    ? value.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 })
    : value;
  const text = source.replace(/[^0-9.-]/g, "");
  const sign = text.startsWith("-") ? "-" : "";
  const [integer, ...fraction] = text.replace(/-/g, "").split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (!fraction.length) return sign + grouped;
  return sign + (grouped || "0") + "." + fraction.join("");
}

export function formatMoneyEdit(input: HTMLInputElement, event: Event) {
  const { value, selectionStart } = input;
  const { isComposing, inputType } = event as InputEvent;
  if (isComposing) return value;

  const formatted = formatMoneyInput(value);
  if (formatted === value) return value;

  input.value = formatted;
  if (selectionStart !== null) {
    const prefix = formatMoneyInput(value.slice(0, selectionStart)).replace(/,/g, "");
    let caret = 0;
    for (let count = 0; caret < formatted.length && count < prefix.length; caret++) {
      if (formatted[caret] !== ",") count++;
    }
    if (inputType === "deleteContentForward" && formatted[caret] === ",") caret++;
    input.setSelectionRange(caret, caret);
  }
  return formatted;
}

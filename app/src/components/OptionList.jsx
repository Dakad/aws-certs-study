// Multiple-choice option rows shared by the v2 pages: full-width clickable
// rows with a clear selected/revealed state.
export default function OptionList({ name, options, chosen, revealed, keyLetter, disabled, onChoose }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="sr-only">Options</legend>
      {options.map((opt) => {
        const picked = chosen === opt.key;
        const isKey = revealed && keyLetter === opt.key;
        const wrongPick = revealed && picked && keyLetter !== opt.key;
        return (
          <label
            key={opt.key}
            className={
              "flex cursor-pointer items-start gap-3 rounded border p-2 " +
              (isKey
                ? "border-emerald-700 bg-emerald-900/40"
                : wrongPick
                  ? "border-rose-700 bg-rose-900/40"
                  : "border-transparent hover:bg-slate-800")
            }
          >
            <input
              type="radio"
              name={name}
              className="mt-1"
              checked={picked}
              disabled={disabled}
              onChange={() => onChoose(opt.key)}
            />
            <span>
              <span className="font-medium">{opt.key}.</span> {opt.text}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

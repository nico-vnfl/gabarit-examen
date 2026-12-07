// champ de formulaire avec son label : <Field label="Titre" name="title" required />
// le name="..." doit être le même que dans form.get("...") côté app/lib
// pour un nombre : type="number" / pour une date : type="date"
import type { InputHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export default function Field(props: FieldProps) {
  const { label, ...inputProps } = props; // ...inputProps transmet name, type, required... à l'input

  return (
    <label className="flex flex-col gap-2">
      <span>{label}</span>
      <input
        {...inputProps}
        className="w-full min-w-0 rounded border border-slate-400 bg-white p-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      />
    </label>
  );
}

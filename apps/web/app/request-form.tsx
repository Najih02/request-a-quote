"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  CATEGORIES,
  CITIES,
  fieldErrors,
  requestSchema,
  type Field,
  type FieldErrors,
  type QuoteRequest,
} from "@quotes/shared";
import { addRequest, RequestError } from "./api";
import { Select } from "./select";

const EMPTY: Record<Field, string> = { title: "", category: "", budget: "", city: "" };
const FIELDS = Object.keys(EMPTY) as Field[];

export function RequestForm({ onAdded }: { onAdded: (request: QuoteRequest) => void }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  function showErrors(next: FieldErrors) {
    setErrors(next);
    const first = FIELDS.find((name) => next[name]);
    if (first) form.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
  }

  function validate(name: Field, all = values) {
    const result = requestSchema.safeParse(all);
    return result.success ? undefined : fieldErrors(result.error)[name];
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFailure(null);
    setAdded(null);

    const result = requestSchema.safeParse(values);
    if (!result.success) return showErrors(fieldErrors(result.error));

    setSending(true);
    try {
      const request = await addRequest(result.data);
      setValues(EMPTY);
      setErrors({});
      setAdded(request.title);
      onAdded(request);
    } catch (e) {
      const error = e as RequestError;
      setFailure(error.message);
      showErrors(error.fields ?? {});
    } finally {
      setSending(false);
    }
  }

  const bind = (name: Field) => ({
    id: name,
    name,
    value: values[name],
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => {
      const next = { ...values, [name]: e.target.value };
      setValues(next);
      setAdded(null);
      // Once a field is marked wrong, clear the message as soon as it is right.
      if (errors[name]) setErrors({ ...errors, [name]: validate(name, next) });
    },
    onBlur: () => {
      if (values[name]) setErrors((current) => ({ ...current, [name]: validate(name) }));
    },
  });

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <FieldRow name="title" label="What do you need?" error={errors.title}>
        <input {...bind("title")} type="text" autoComplete="off" placeholder="Paint a living room" />
      </FieldRow>
      <FieldRow name="category" label="Category" error={errors.category}>
        <Select {...bind("category")} options={CATEGORIES} />
      </FieldRow>
      <div className="pair">
        <FieldRow name="budget" label="Budget in AED" error={errors.budget}>
          <input {...bind("budget")} type="text" inputMode="decimal" autoComplete="off" placeholder="2,500" />
        </FieldRow>
        <FieldRow name="city" label="City" error={errors.city}>
          <Select {...bind("city")} options={CITIES} />
        </FieldRow>
      </div>

      <button type="submit" className="submit" disabled={sending}>
        {sending ? "Adding request" : "Add request"}
      </button>
      <p className="status" role="status">
        {added && <>Added “{added}”.</>}
      </p>
      {failure && (
        <p className="failure" role="alert">
          {failure}
        </p>
      )}
    </form>
  );
}

function FieldRow(props: { name: Field; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label id={`${props.name}-label`} htmlFor={props.name}>{props.label}</label>
      {props.children}
      {props.error && (
        <p className="error" id={`${props.name}-error`}>
          {props.error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  id: string;
  value: string;
  options: readonly string[];
  onChange: (event: { target: { value: string } }) => void;
  onBlur: () => void;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

/** Dropdown with the keyboard and screen reader behaviour of a native select. Focus stays on the button. */
export function Select({ id, value, options, onChange, onBlur, ...aria }: Props) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ above: false, maxHeight: 0 });
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show(index = Math.max(0, options.indexOf(value))) {
    const box = button.current!.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - 24;
    const room = box.top - 24;
    // Open downwards unless it is really cramped there; the list scrolls if it does not fit.
    const above = below < 200 && room > below;
    setPlace({ above, maxHeight: Math.max(140, above ? room : below) });
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    onChange({ target: { value: options[index] } });
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) return;
    const last = options.length - 1;
    const now = Date.now();
    const typing = now - typed.current.at < 600 && typed.current.text !== "";

    if (e.key === "Tab") {
      if (open) choose(active);
      return;
    }
    if (e.key === "Escape") {
      if (!open) return;
      setOpen(false);
    } else if (e.key === "Enter" || (e.key === " " && !typing)) {
      if (open) choose(active);
      else show();
    } else if (e.key === "ArrowDown") {
      if (open) setActive(Math.min(active + 1, last));
      else show();
    } else if (e.key === "ArrowUp") {
      if (open) setActive(Math.max(active - 1, 0));
      else show();
    } else if (e.key === "Home") {
      show(0);
    } else if (e.key === "End") {
      show(last);
    } else if (e.key.length === 1 && !e.altKey) {
      // Type the first letters to jump to an option.
      const text = (typing ? typed.current.text : "") + e.key.toLowerCase();
      typed.current = { text, at: now };
      const match = options.findIndex((o) => o.toLowerCase().startsWith(text));
      if (match >= 0) show(match);
      else if (!open) show();
    } else {
      return;
    }
    e.preventDefault();
  }

  return (
    <div className="select" data-open={open}>
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        {...aria}
        data-empty={value === ""}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setOpen(false);
          onBlur();
        }}
      >
        <span>{value || "Choose"}</span>
        <svg className="chevron" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>

      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        hidden={!open}
        data-above={place.above}
        style={{ maxHeight: place.maxHeight }}
        onMouseDown={(e) => e.preventDefault()} // keep focus on the button
      >
        {options.map((option, i) => (
          <li
            key={option}
            id={`${id}-${i}`}
            role="option"
            aria-selected={option === value}
            data-active={i === active}
            onMouseMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            {option}
            {option === value && (
              <svg viewBox="0 0 16 12" aria-hidden="true">
                <path d="M1 6.5l4.5 4.5L15 1" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

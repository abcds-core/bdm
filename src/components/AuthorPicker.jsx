// AuthorPicker.jsx
import { useState } from "react";
import { Plus, UserPlus } from "lucide-react";
import { useAuthorSearch } from "../utils/useAuthorSearch";
import "./AuthorPicker.css";

export default function AuthorPicker({ selectedIds, onSelect, onCreate }) {
  const MIN_CHARS = 2;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { results, loading } = useAuthorSearch(query, 6);

  const ready = query.trim().length >= MIN_CHARS;
  const options = ready ? results.filter((a) => !selectedIds.has(a.id)) : [];
  const showCreate = ready && !loading && options.length === 0;

  function choose(author) {
    onSelect(author);
    setQuery("");
    setActive(0);
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (options[active]) choose(options[active]);
      else if (showCreate) onCreate(query.trim());
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="tpb__picker">
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls="tpb-author-list"
        className="tpb__input"
        placeholder="Search authors by name or organization"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)} // lets clicks land
        onKeyDown={handleKeyDown}
      />

      {open && (options.length > 0 || showCreate) && (
        <ul id="tpb-author-list" role="listbox" className="tpb__results">
          {options.map((a, i) => (
            <li
              key={a.id}
              role="option"
              aria-selected={i === active}
              className={`tpb__result ${i === active ? "is-active" : ""}`}
              onMouseDown={() => choose(a)}
              onMouseEnter={() => setActive(i)}
            >
              <span className="tpb__result-name">{a.name}</span>{" "}
              {a.affiliations[0]?.organization && (
                <span className="tpb__result-org">
                  ({a.affiliations[0].organization})
                </span>
              )}
            </li>
          ))}

          {showCreate && (
            <li
              role="option"
              className="tpb__result tpb__result--create"
              onMouseDown={() => onCreate(query.trim())}
              onClick={() => setGuestOpen(true)}
            >
              <UserPlus size={14} /> Add “{query.trim()}” as new author
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

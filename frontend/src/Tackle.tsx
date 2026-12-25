// The few drawings the dashboard uses. All are decoration: the words next to them carry the meaning.

export function Hook() {
  return (
    <svg className="tackle" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="15" cy="3.5" r="2" />
      <path d="M15 5.5V15a5 5 0 0 1-10 0v-2.5M5 12.5l3.5 3" />
    </svg>
  );
}

export function Fish() {
  return (
    <svg className="tackle fish" viewBox="0 0 32 24" aria-hidden="true">
      <path d="M2 12C7 4.5 17 4 23 12l7-6v12l-7-6C17 20 7 19.5 2 12Z" />
      <circle className="eye" cx="8.5" cy="11" r="1.4" />
    </svg>
  );
}

export function Float() {
  return (
    <svg className="tackle" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1v5" />
      <circle cx="12" cy="13" r="7" />
      <path className="band" d="M5 13a7 7 0 0 0 14 0Z" />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="brand">
      <Hook />
      Hookline
    </span>
  );
}

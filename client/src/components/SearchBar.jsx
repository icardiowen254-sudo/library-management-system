import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 350 }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(value.trim());
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay, onSearch]);

  return (
    <label className="search-box">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by book title or author..."
        aria-label="Search by book title or author"
      />
      {value && (
        <button className="clear-search" type="button" onClick={() => setValue('')} aria-label="Clear search">×</button>
      )}
    </label>
  );
}
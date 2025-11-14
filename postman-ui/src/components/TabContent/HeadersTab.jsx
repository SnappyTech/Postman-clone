import { useState } from "react";

const initialHeaders = [
  { id: Date.now(), enabled: true, key: "", value: "", description: "" }
];


export default function HeadersTab() {
  const [headers, setHeaders] = useState(initialHeaders);

  const handleChange = (idx, field, value) => {
    // Only allow editing of 'description' for first header; all fields for others
    const next = headers.map((row, i) =>
      i === idx
        ? {
            ...row,
            [field]:
              idx === 0 && (field === "key" || field === "value")
                ? row[field] // Prevent editing key/value for first row
                : value
          }
        : row
    );
    // Add a new empty row if the last row is edited (except for first row)
    if (
      idx === headers.length - 1 &&
      (next[idx].key || next[idx].value || next[idx].description)
    ) {
      next.push({ id: Date.now(), enabled: true, key: "", value: "", description: "" });
    }
    setHeaders(next);
  };

  const handleEnabled = idx =>
    setHeaders(headers.map((row, i) =>
      i === idx ? { ...row, enabled: !row.enabled } : row
    ));

  return (
    <div>
      <div className="flex items-center gap-3 mb-2 text-[15px]">
        <span className="font-semibold">Headers</span>
        <button className="flex items-center px-2 h-7 bg-gray-100 text-gray-600 rounded-full border text-xs cursor-default">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.5" strokeWidth="1"/></svg>
          <span>6 hidden</span>
        </button>
      </div>
      <div className="w-full border-t border-l border-r border-gray-200 rounded-t overflow-x-auto">
        <div className="grid grid-cols-[45px_1fr_1fr_1fr_120px] font-semibold text-[15px] bg-gray-50 text-gray-700 border-b border-gray-200">
          <div className="p-2 border-r border-gray-300"></div>
          <div className="p-2 border-r border-gray-300">Key</div>
          <div className="p-2 border-r border-gray-300">Value</div>
          <div className="p-2 border-r border-gray-300">Description</div>
          <div className="p-2 text-right pr-4">Bulk Edit</div>
        </div>
        {headers.map((row, idx) => (
          <div key={row.id} className={`grid grid-cols-[45px_1fr_1fr_1fr_120px]  border-b border-gray-200`}>
            <div className="flex items-center justify-center p-2">
              <input
                type="checkbox"
                checked={row.enabled}
                onChange={() => handleEnabled(idx)}
                className="scale-125 accent-blue-600"
              />
            </div>
            {/* First row: static key/value, editable description */}
            {idx === 0 ? (
              <>
                <div className="p-2 cursor-not-allowed text-gray-700">{row.key}</div>
                <div className="p-2 cursor-not-allowed text-gray-700">{row.value}</div>
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.description}
                  placeholder="Description"
                  onChange={e => handleChange(idx, "description", e.target.value)}
                />
                <div className="pr-4"></div>
              </>
            ) : (
              <>
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.key}
                  placeholder="Key"
                  onChange={e => handleChange(idx, "key", e.target.value)}
                />
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.value}
                  placeholder="Value"
                  onChange={e => handleChange(idx, "value", e.target.value)}
                />
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.description}
                  placeholder="Description"
                  onChange={e => handleChange(idx, "description", e.target.value)}
                />
                <div className="flex items-center justify-end pr-4">
                  {(row.key || row.value || row.description) && (
                    <button
                      className="text-gray-400 hover:text-red-500 px-2"
                      title="Remove"
                      tabIndex={-1}
                      onClick={() => setHeaders(headers.filter((_, i) => i !== idx))}
                    >
                      ×
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

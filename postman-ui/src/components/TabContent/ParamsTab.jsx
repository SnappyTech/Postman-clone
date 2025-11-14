import { useState } from "react";

const initialRows = [{ id: 1, key: "", value: "", description: "" }];

export default function ParamsTab() {
  const [rows, setRows] = useState(initialRows);

  const handleChange = (idx, field, value) => {
    const updated = rows.map((row, i) =>
      i === idx ? { ...row, [field]: value } : row
    );

    // Add new empty row when last one is edited
    if (
      idx === rows.length - 1 &&
      (value || updated[idx].key || updated[idx].value || updated[idx].description)
    ) {
      updated.push({ id: Date.now(), key: "", value: "", description: "" });
    }

    setRows(updated);
  };

  const handleRemove = (idx) => {
    setRows(rows.filter((_, i) => i !== idx));
  };

  return (
    <div className="pt-2">
      <div className="font-semibold text-sm mb-2">Query Params</div>

      <div className="border border-gray-300  overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-4 bg-gray-100 border-b border-gray-300 text-[12px] font-semibold text-gray-700">
          <div className="p-2 border-r border-gray-300">Key</div>
          <div className="p-2 border-r border-gray-300">Value</div>
          <div className="p-2 border-r border-gray-300">Description</div>
          <div className="p-2 text-right pr-4">Bulk Edit</div>
        </div>

        {/* Rows */}
        {rows.map((row, idx) => (
          <div
            key={row.id}
            className="grid grid-cols-4 text-[12px] border-t border-gray-200 hover:bg-gray-50"
          >
            <input
              className="p-2 border-r border-gray-300 bg-transparent outline-none"
              value={row.key}
              placeholder="Key"
              onChange={(e) => handleChange(idx, "key", e.target.value)}
            />
            <input
              className="p-2 border-r border-gray-300 bg-transparent outline-none"
              value={row.value}
              placeholder="Value"
              onChange={(e) => handleChange(idx, "value", e.target.value)}
            />
            <input
              className="p-2 border-r border-gray-300 bg-transparent outline-none"
              value={row.description}
              placeholder="Description"
              onChange={(e) => handleChange(idx, "description", e.target.value)}
            />
            <div className="flex items-center justify-end pr-4">
              {(row.key || row.value || row.description) && (
                <button
                  className="text-gray-400 hover:text-red-500 text-lg font-bold"
                  title="Remove"
                  onClick={() => handleRemove(idx)}
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

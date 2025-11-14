import { useState } from "react";
import axios from "axios";

const BODY_TYPES = [
  { value: "none", label: "none" },
  { value: "form-data", label: "form-data" },
  { value: "x-www-form-urlencoded", label: "x-www-form-urlencoded" },
  { value: "raw", label: "raw" },
  { value: "binary", label: "binary" },
  { value: "graphql", label: "GraphQL" }
];

const RAW_SUBTYPES = ["Text", "JavaScript", "JSON", "HTML", "XML"];

export default function BodyTab({ 
  type, setType, 
  rawSubtype, setRawSubtype, 
  rawBody, setRawBody,
  rows, setRows,
  file, setFile
}) {

  const handleRowChange = (idx, field, value) => {
    const updated = rows.map((row, i) =>
      i === idx ? { ...row, [field]: value } : row
    );
    // Add blank on last edit
    if (
      idx === rows.length - 1 &&
      (updated[idx].key || updated[idx].value || updated[idx].description)
    ) {
      updated.push({ id: Date.now(), key: "", value: "", description: "", vtype: "Text" });
    }
    setRows(updated);
  };

  return (
    <div>
      {/* Body type selector */}
      <div className="flex gap-6 mb-4 items-center mt-1">
        {BODY_TYPES.map(bt => (
          <label key={bt.value} className="flex items-center gap-2 text-[15px]">
            <input
              type="radio"
              name="body-type"
              checked={type === bt.value}
              onChange={() => setType(bt.value)}
              className="accent-blue-600 scale-110"
            />
            <span className={type === bt.value ? "font-semibold text-blue-700" : ""}>
              {bt.label}
            </span>
          </label>
        ))}
        {/* For "raw", add the mini-dropdown for format */}
        {type === "raw" && (
          <select
            value={rawSubtype}
            onChange={e => setRawSubtype(e.target.value)}
            className="ml-4 border px-2 py-0.5 rounded text-sm"
          >
            {RAW_SUBTYPES.map(sub => (
              <option key={sub}>{sub}</option>
            ))}
          </select>
        )}
      </div>

      {/* Main area, mode specific */}
      <div>
        {/* Key-Value Table for form-data/x-www-form-urlencoded (matches Postman) */}
        {(type === "form-data" || type === "x-www-form-urlencoded") && (
          <div className="w-full border rounded bg-gray-50">
            <div className="grid grid-cols-3 font-semibold text-[15px] bg-gray-100 text-gray-700 border-b border-gray-200">
              <div className="p-2">Key</div>
              <div className="p-2">Value</div>
              <div className="p-2">Description</div>
            </div>
            {rows.map((row, idx) => (
              <div key={row.id} className="grid grid-cols-3 border-b border-gray-100">
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.key}
                  placeholder="Key"
                  onChange={e => handleRowChange(idx, "key", e.target.value)}
                />
                {/* for form-data, add value type select in Value cell */}
                {type === "form-data" ? (
                  <div className="flex items-center">
                    <select
                      className="mr-2 border text-xs rounded px-1 py-0.5 text-gray-600"
                      value={row.vtype}
                      onChange={e => handleRowChange(idx, "vtype", e.target.value)}
                    >
                      <option>Text</option>
                      <option>File</option>
                    </select>
                    <input
                      className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                      value={row.value}
                      placeholder="Value"
                      onChange={e => handleRowChange(idx, "value", e.target.value)}
                      disabled={row.vtype === "File"}
                    />
                  </div>
                ) : (
                  <input
                    className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                    value={row.value}
                    placeholder="Value"
                    onChange={e => handleRowChange(idx, "value", e.target.value)}
                  />
                )}
                <input
                  className="p-2 border-none outline-none bg-transparent w-full text-[15px]"
                  value={row.description}
                  placeholder="Description"
                  onChange={e => handleRowChange(idx, "description", e.target.value)}
                />
              </div>
            ))}
          </div>
        )}

        {/*Raw Body*/}
        {type === "raw" && (
          <textarea
            rows={8}
            className="w-full border rounded p-3 bg-gray-50 font-mono text-[15px]"
            placeholder={`Paste your ${rawSubtype} here...`}
            value={rawBody}
            onChange={e => setRawBody(e.target.value)}
          />
        )}

        {/* GraphQL: Two side by side textareas */}
        {type === "graphql" && (
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-xs text-gray-800">QUERY</span>
                <select className="border px-1 py-0.5 rounded text-xs">
                  <option>Auto Fetch</option>
                  <option>No schema</option>
                </select>
              </div>
              <textarea rows={8} className="w-full border rounded p-2 bg-gray-50 font-mono text-sm" />
            </div>
            <div className="flex-1 flex flex-col">
              <span className="font-semibold text-xs text-gray-800 mb-2">GRAPHQL VARIABLES</span>
              <textarea rows={8} className="w-full border rounded p-2 bg-gray-50 font-mono text-sm" />
            </div>
          </div>
        )}

        {/* Binary: File input */}
        {type === "binary" && (
          <div className="flex flex-col items-start gap-3">
            <input
              type="file"
              className="p-2 border rounded bg-white"
              value={file ? file.name : ""}
              onChange={e => setFile(e.target.files[0])}
            />
            {/* list/display the selected file */}
            {file && <span className="text-sm">{file.name}</span>}
          </div>
        )}

        {/* None: message */}
        {type === "none" && (
          <div className="p-6 text-gray-400 text-[15px]">This request does not have a body</div>
        )}
      </div>
    </div>
  );
}

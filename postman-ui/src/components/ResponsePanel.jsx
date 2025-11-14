import React, { useRef, useState, useEffect } from "react";

export default function ResponsePanel({
  children,
  statusCode,
  statusText,
  responseTime,
  responseHeaders,
  rawResponse,
}) {
  const [height, setHeight] = useState(340);
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("Body");
  const [bodyMode, setBodyMode] = useState("JSON");
  const [showBodyDropdown, setShowBodyDropdown] = useState(false);

  const isDragging = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);
  const dropdownRef = useRef(null);

  const startDrag = (e) => {
    isDragging.current = true;
    startY.current = e.clientY;
    startHeight.current = height;
    document.body.style.cursor = "ns-resize";
    document.body.style.userSelect = "none";
  };

  const stopDrag = () => {
    isDragging.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };

  const onDrag = (e) => {
    if (!isDragging.current || collapsed) return;
    const deltaY = e.clientY - startY.current;
    const newHeight = Math.max(
      120,
      Math.min(window.innerHeight - 120, startHeight.current - deltaY)
    );
    setHeight(newHeight);
  };

  useEffect(() => {
    const move = (e) => onDrag(e);
    const up = () => stopDrag();
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, []);

  // Click outside to close Body dropdown
  useEffect(() => {
    const handler = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowBodyDropdown(false);
      }
    };
    if (showBodyDropdown) {
      document.addEventListener("mousedown", handler);
    } else {
      document.removeEventListener("mousedown", handler);
    }
    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [showBodyDropdown]);

  // Use only real entries from responseHeaders
  const headerEntries = responseHeaders
    ? Object.entries(responseHeaders)
    : [];
  const headersTabLabel = `Headers${headerEntries.length ? ` (${headerEntries.length})` : ""}`;

  // When switching tabs, dropdown closes
  useEffect(() => {
    if (activeTab !== "Body") setShowBodyDropdown(false);
  }, [activeTab]);

  // Reset to JSON on "Body" tab select
  useEffect(() => {
    if (activeTab === "Body") setBodyMode("JSON");
  }, [activeTab]);

  return (
    <div
      className={`absolute ml-[-15px] mt-2 bottom-0 w-full z-30 border-t bg-white shadow-lg transition-all duration-150 ${
        collapsed ? "h-[44px]" : ""
      }`}
      style={{
        height: collapsed ? "44px" : `${height}px`,
        minHeight: "44px",
      }}
    >
      {/* Top Drag Handle - NEW */}
      {!collapsed && (
        <div
          className="w-full  cursor-ns-resize flex items-center justify-center bg-white hover:bg-blue-200 active:bg-gray-200 border-b"
          onMouseDown={startDrag}
        >
          <span className="h-0.5 rounded w-10 bg-gray-300" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b bg-white select-none">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[15px]">Response</span>
        </div>
        {/* Status and Time */}
        {!collapsed && (
          <div className="flex items-center gap-4 text-sm text-gray-600">
            {statusCode !== undefined && (
              <span className="flex items-center gap-1">
                <strong>Status:</strong>
                <span
                  className={`font-medium ${
                    statusCode >= 200 && statusCode < 300
                      ? "text-green-600"
                      : statusCode >= 400
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {statusCode}
                </span>
                {statusText && <span className="ml-1">{statusText}</span>}
              </span>
            )}
            {responseTime !== undefined && (
              <span className="flex items-center gap-1">
                <strong>Time:</strong> {responseTime} ms
              </span>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      {!collapsed && (
        <div className="flex px-4 pt-1 bg-white border-b gap-2 text-sm">
          {/* BODY TAB as DROPDOWN */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => {
                setActiveTab("Body");
                setShowBodyDropdown((open) => !open);
              }}
              className={`flex items-center py-1 px-3 rounded-t ${
                activeTab === "Body"
                  ? "bg-gray-50 font-bold border-b-2 border-blue-600 text-blue-600"
                  : "hover:bg-gray-50 text-gray-600"
              }`}
              style={{ minWidth: 80 }}
            >
              Body
              <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {/* Dropdown */}
            {activeTab === "Body" && showBodyDropdown && (
              <div className="absolute left-0 top-full mt-1 w-36 bg-white border rounded shadow z-10">
                <button
                  className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                    bodyMode === "JSON" ? "font-bold text-blue-600" : ""
                  }`}
                  onClick={() => {
                    setBodyMode("JSON");
                    setShowBodyDropdown(false);
                  }}
                >
                  JSON
                </button>
                <button
                  className={`w-full text-left px-4 py-2 hover:bg-gray-100 ${
                    bodyMode === "Raw" ? "font-bold text-blue-600" : ""
                  }`}
                  onClick={() => {
                    setBodyMode("Raw");
                    setShowBodyDropdown(false);
                  }}
                >
                  Raw
                </button>
              </div>
            )}
          </div>
          {/* HEADERS TAB */}
          <button
            onClick={() => setActiveTab("Headers")}
            className={`py-1 px-3 rounded-t ${
              activeTab === "Headers"
                ? "bg-gray-50 font-bold border-b-2 border-blue-600 text-blue-600"
                : "hover:bg-gray-50 text-gray-600"
            }`}
          >
            {headersTabLabel}
          </button>
        </div>
      )}
      {/* Response content */}
      <div
        className="flex-1 bg-white overflow-auto"
        style={{ maxHeight: collapsed ? 0 : "calc(100% - 100px)" }}
      >
        {!collapsed && (
          <>
            {activeTab === "Body" && (
              bodyMode === "JSON" ? (
                children
              ) : (
                <pre className="text-sm text-gray-700 p-4 whitespace-pre-wrap">
                  {rawResponse || "No raw data"}
                </pre>
              )
            )}
            {activeTab === "Headers" && (
              <div className="p-4">
                <table className="min-w-full text-xs text-gray-700 border border-gray-200">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="text-left px-4 py-2 w-1/2 border-b">Key</th>
                      <th className="text-left px-4 py-2 border-b">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {headerEntries.length > 0 ? (
                      headerEntries.map(([k, v], i) => (
                        <tr key={k + '-' + i} className="border-b last:border-none">
                          <td className="px-4 py-2 align-top">{k}</td>
                          <td className="px-4 py-2 align-top">{v}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="px-4 py-2 text-gray-400" colSpan={2}>
                          No headers
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

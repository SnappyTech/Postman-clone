import { useState } from "react";
import { Pencil, Trash2, X, ChevronRight } from "lucide-react";

export default function HistoryGroup({ date, items, handleReuse }) {
  const [editId, setEditId] = useState(null);
  const [editedUrl, setEditedUrl] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [collapsed, setCollapsed] = useState(false); 

  const handleSaveRename = (id) => {
    const updated = JSON.parse(localStorage.getItem("history") || "[]").map(
      (h) => (h.id === id ? { ...h, url: editedUrl.trim() } : h)
    );
    localStorage.setItem("history", JSON.stringify(updated));
    setEditId(null);
    window.dispatchEvent(new Event("storage"));
  };

  const handleDelete = (id) => {
    const updated = JSON.parse(localStorage.getItem("history") || "[]").filter(
      (h) => h.id !== id
    );
    localStorage.setItem("history", JSON.stringify(updated));
    setDeleteId(null);
    window.dispatchEvent(new Event("storage"));
  };

  const getBadgeColor = (method) => {
    switch (method) {
      case "GET":
        return "bg-green-100 text-green-700";
      case "POST":
        return "bg-blue-100 text-blue-700";
      case "PATCH":
        return "bg-yellow-100 text-yellow-700";
      case "DELETE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="mb-2">
      {/* Collapsible Date Header */}
      <div
        className="font-semibold mb-1 flex items-center cursor-pointer hover:text-blue-600"
        onClick={() => setCollapsed(!collapsed)}
      >
        <ChevronRight
          size={16}
          className={`mr-1 transition-transform ${
            collapsed ? "" : "rotate-90"
          }`}
        />
        {date}
      </div>

      {/* Collapsible Content */}
      {!collapsed && items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between p-2 rounded bg-gray-50 border mb-1 hover:bg-gray-100 relative"
          title={`${item.method} ${item.url}`}
        >
          <span
            className={`font-bold text-xs px-2 py-1 rounded-md mr-2 ${getBadgeColor(
              item.method
            )}`}
          >
            {item.method}
          </span>

          <div className="flex-1 truncate text-gray-700">
            {editId === item.id ? (
              <input
                value={editedUrl}
                onChange={(e) => setEditedUrl(e.target.value)}
                onBlur={() => handleSaveRename(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveRename(item.id);
                  if (e.key === "Escape") setEditId(null);
                }}
                className="border rounded px-1 py-0.5 text-xs w-full"
                autoFocus
              />
            ) : (
              <span
                onClick={() => handleReuse(item)}
                className="cursor-pointer"
              >
                {item.url}
              </span>
            )}
          </div>

          <span className="ml-2 text-gray-500 text-xs">{item.statusCode}</span>

          <div className="flex items-center gap-1 ml-2">
            {editId === item.id ? (
              <button
                title="Cancel"
                className="text-gray-400 hover:text-gray-600"
                onClick={() => setEditId(null)}
              >
                <X size={14} />
              </button>
            ) : (
              <button
                title="Rename"
                className="text-gray-500 hover:text-blue-600"
                onClick={() => {
                  setEditedUrl(item.url);
                  setEditId(item.id);
                }}
              >
                <Pencil size={14} />
              </button>
            )}

            <button
              title="Delete"
              className="text-red-500 hover:text-red-700"
              onClick={() => setDeleteId(item.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>

          {deleteId === item.id && (
            <div className="absolute right-5 top-full mt-1 bg-white border rounded shadow-lg p-2 text-xs z-50">
              <p>Delete this history entry?</p>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
                <button
                  className="px-2 py-1 bg-red-500 text-white hover:bg-red-600 rounded"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, X, ChevronRight } from "lucide-react";
import HistoryGroup from "./HistoryGroup";

function groupHistory(history) {
  const groups = {};
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  
  const getDateKey = (ts) => {
    const d = new Date(ts);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString();
  };
  
  for (let item of history) {
    const key = getDateKey(item.timestamp);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}

function groupDbHistory(history) {
  const groups = {};
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  
  const getDateKey = (dateStr) => {
    const d = new Date(dateStr);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString();
  };
  
  for (let item of history) {
    const key = getDateKey(item.executed_at);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}

export default function HistoryTab({
  history,
  setHistory,
  dbHistory,
  setDbHistory,
  searchText,
  setSearchText,
  searchMethod,
  setSearchMethod,
  onReuseHistory,
  user,
}) {
  const [editDbId, setEditDbId] = useState(null);
  const [editedDbUrl, setEditedDbUrl] = useState("");
  const [deleteDbId, setDeleteDbId] = useState(null);
  const [collapsedDbSections, setCollapsedDbSections] = useState({});

  useEffect(() => {
    const fetchDbHistory = async () => {
      try {
        const user = JSON.parse(sessionStorage.getItem("user"));
        if (!user?.user_id) return;

        const res = await axios.get(
          `http://localhost:3000/api/history/${user.user_id}`
        );
        setDbHistory(res.data || []);
      } catch (err) {
        console.error("Failed to fetch history from DB:", err.message);
      }
    };

    fetchDbHistory();
  }, []);

  const handleClearHistory = () => {
    localStorage.removeItem("history");
    setHistory([]);
  };

  const filteredHistory = history.filter(
    (item) =>
      (!searchMethod || item.method === searchMethod) &&
      (!searchText || item.url.toLowerCase().includes(searchText.toLowerCase()))
  );

  const filteredDbHistory = dbHistory.filter(
    (item) =>
      (!searchMethod || item.method === searchMethod) &&
      (!searchText || item.url.toLowerCase().includes(searchText.toLowerCase()))
  );

  const grouped = groupHistory(filteredHistory);
  const groupedDb = groupDbHistory(filteredDbHistory);

  const handleReuse = (item) => {
    if (typeof onReuseHistory === "function") {
      onReuseHistory(item);
    }
  };

  const toggleDbSection = (date) => {
    setCollapsedDbSections((prev) => ({
      ...prev,
      [date]: !prev[date],
    }));
  };

  const handleSaveDbRename = async (item) => {
    if (!editedDbUrl.trim()) {
      setEditDbId(null);
      return;
    }

    try {
      await axios.patch(
        `http://localhost:3000/api/history/${item.history_id}`,
        { url: editedDbUrl.trim() }
      );
      
      setDbHistory((prev) =>
        prev.map((h) =>
          h.history_id === item.history_id
            ? { ...h, url: editedDbUrl.trim() }
            : h
        )
      );
      setEditDbId(null);
    } catch (err) {
      console.error("Rename failed:", err);
      alert("Failed to rename history");
    }
  };

  const handleDeleteDbHistory = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/api/history/${id}`);
      setDbHistory((prev) => prev.filter((h) => h.history_id !== id));
      setDeleteDbId(null);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete history");
    }
  };

  const getBadgeColor = (method) => {
    switch (method) {
      case "GET":
        return "bg-green-50 text-green-700";
      case "POST":
        return "bg-blue-50 text-blue-700";
      case "PUT":
        return "bg-orange-50 text-orange-700";
      case "PATCH":
        return "bg-yellow-50 text-yellow-700";
      case "DELETE":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  return (
    <div
      className="p-2 text-sm text-gray-800 relative overflow-y-auto"
      // style={{ height: "100vh" }}
    >
      <div className="mb-3 font-semibold flex items-center">
        History
        <button
          className="ml-3 text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-300"
          onClick={handleClearHistory}
        >
          Clear All
        </button>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search URL"
          className="ml-3 px-2 py-1 rounded border text-xs"
          style={{ width: 100 }}
        />
        <select
          value={searchMethod}
          onChange={(e) => setSearchMethod(e.target.value)}
          className="ml-2 border px-2 py-1 rounded text-xs"
          style={{ minWidth: 50 }}
        >
          <option value="">All</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      {Object.keys(groupedDb).length > 0 && (
        <div className="mt-4">
          {Object.entries(groupedDb).map(([date, items]) => (
            <div key={date} className="mb-2">
              <div
                className="font-semibold mb-1 flex items-center cursor-pointer hover:text-blue-600"
                onClick={() => toggleDbSection(date)}
              >
                <ChevronRight
                  size={16}
                  className={`mr-1 transition-transform ${
                    collapsedDbSections[date] ? "" : "rotate-90"
                  }`}
                />
                {date}
              </div>

              {!collapsedDbSections[date] &&
                items.map((item) => (
                  <div
                    key={item.history_id}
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
                      {editDbId === item.history_id ? (
                        <input
                          value={editedDbUrl}
                          onChange={(e) => setEditedDbUrl(e.target.value)}
                          onBlur={() => handleSaveDbRename(item)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveDbRename(item);
                            if (e.key === "Escape") setEditDbId(null);
                          }}
                          className="border rounded px-1 py-0.5 text-xs w-full"
                          autoFocus
                        />
                      ) : (
                        <span
                          onClick={() =>
                            handleReuse({
                              method: item.method,
                              url: item.url,
                              requestBody: item.request_body || "",
                              statusCode: item.response_status,
                            })
                          }
                          className="cursor-pointer"
                        >
                          {item.url}
                        </span>
                      )}
                    </div>

                    <span className="ml-2 text-gray-500 text-xs">
                      {item.response_status} • {item.duration_ms} ms
                    </span>

                    <div className="flex items-center gap-1 ml-2">
                      {editDbId === item.history_id ? (
                        <button
                          title="Cancel"
                          className="text-gray-400 hover:text-gray-600"
                          onClick={() => setEditDbId(null)}
                        >
                          <X size={14} />
                        </button>
                      ) : (
                        <button
                          title="Rename"
                          className="text-gray-500 hover:text-blue-600"
                          onClick={() => {
                            setEditedDbUrl(item.url);
                            setEditDbId(item.history_id);
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                      )}

                      <button
                        title="Delete"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => setDeleteDbId(item.history_id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {deleteDbId === item.history_id && (
                      <div className="absolute right-5 top-full mt-1 bg-white border rounded shadow-lg p-2 text-xs z-50">
                        <p>Delete this history entry?</p>
                        <div className="flex justify-end gap-2 mt-2">
                          <button
                            className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
                            onClick={() => setDeleteDbId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            className="px-2 py-1 bg-red-500 text-white hover:bg-red-600 rounded"
                            onClick={() =>
                              handleDeleteDbHistory(item.history_id)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

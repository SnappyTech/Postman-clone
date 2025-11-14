import { useState, useRef, useEffect } from "react";

const methodColors = {
  GET: "text-green-600 border-green-500",
  POST: "text-blue-600 border-blue-500",
  PUT: "text-orange-600 border-orange-500",
  PATCH: "text-orange-600 border-orange-500",
  DELETE: "text-red-500 border-red-500",
};

export default function RequestTabs({
  tabs,
  setTabs,
  onTabClick,
  onTabRenamed,
  onSave,
}) {
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [showCloseWarning, setShowCloseWarning] = useState(false);
  const [tabToClose, setTabToClose] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollContainerRef = useRef(null);

  const handleRename = (tab) => {
    setEditing(tab.id);
    setEditValue(tab.name);
  };

  const handleRenameBlur = (tab) => {
    const newName = editValue.trim();
    setTabs(
      tabs.map((t) => (t.id === tab.id ? { ...t, name: newName } : t))
    );
    if (typeof onTabRenamed === "function" && newName) {
      onTabRenamed(tab.id, newName);
    }
    setEditing(null);
  };

  const closeTab = (tabId) => {
    const tabToCloseData = tabs.find((t) => t.id === tabId);
    if (tabToCloseData?.hasUnsavedChanges) {
      setTabToClose(tabId);
      setShowCloseWarning(true);
      return;
    }
    executeCloseTab(tabId);
  };

  const executeCloseTab = (tabId) => {
    let idx = tabs.findIndex((t) => t.id === tabId);
    let updated = tabs.filter((tab) => tab.id !== tabId);

    if (updated.length > 0 && tabs[idx].active) {
      const newIdx = idx === 0 ? 0 : idx - 1;
      updated = updated.map((tab, i) => ({
        ...tab,
        active: i === newIdx,
      }));
      if (typeof onTabClick === "function" && updated[newIdx]) {
        onTabClick(updated[newIdx]);
      }
    }
    setTabs(updated);
    setShowCloseWarning(false);
    setTabToClose(null);
  };

  const setActive = (tabId) => {
    setTabs(tabs.map((tab) => ({ ...tab, active: tab.id === tabId })));
    const clickedTab = tabs.find((t) => t.id === tabId);
    if (clickedTab && typeof onTabClick === "function") {
      onTabClick(clickedTab);
    }
  };

  const addTab = () => {
    const id = Date.now();
    const newTab = {
      id,
      method: "GET",
      name: "New Request",
      url: "",
      body: "",
      active: true,
      hasUnsavedChanges: false,
    };
    setTabs([...tabs.map((tab) => ({ ...tab, active: false })), newTab]);
    if (typeof onTabClick === "function") {
      onTabClick(newTab);
    }
    
    // Scroll to the end after adding new tab
    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
      }
    }, 100);
  };

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollLeft = container.scrollLeft;
      const scrollWidth = container.scrollWidth;
      const clientWidth = container.clientWidth;

      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -200,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 200,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollButtons);
      window.addEventListener("resize", checkScrollButtons);
    }
    return () => {
      if (container) {
        container.removeEventListener("scroll", checkScrollButtons);
      }
      window.removeEventListener("resize", checkScrollButtons);
    };
  }, [tabs]);

  return (
    <>
      <div className="flex items-center border-b bg-white relative min-h-[40px]">
        {/* Left Arrow Button */}
        <button
          onClick={scrollLeft}
          disabled={!canScrollLeft}
          className={`flex-shrink-0 px-3 h-[40px] border-r hover:bg-gray-100 transition ${
            !canScrollLeft ? 'opacity-30 ' : 'opacity-100'
          }`}
          title="Scroll left"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-4 w-4" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Scrollable tab list */}
        <div
          ref={scrollContainerRef}
          className="flex items-center overflow-x-auto whitespace-nowrap pl-2 pr-2 flex-1 no-scrollbar scroll-smooth"
          style={{ height: "40px" }}
        >
          <style jsx>{`   
            .no-scrollbar::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex items-center px-2 mr-1 rounded-t-md border-b-2 cursor-pointer group flex-shrink-0
                ${
                  tab.active
                    ? `${methodColors[tab.method] || "border-blue-500"} bg-white font-semibold`
                    : "border-transparent text-gray-600 bg-white"
                }`}
              onClick={() => setActive(tab.id)}
            >
              {tab.hasUnsavedChanges && (
                <span className="text-orange-500 mr-1 text-lg leading-none">
                  •
                </span>
              )}

              <span
                className={`mr-1 uppercase ${
                  methodColors[tab.method]?.split(" ")[0]
                } font-bold text-xs`}
              >
                {tab.method}
              </span>

              {editing === tab.id ? (
                <input
                  className="text-xs border rounded px-1 py-0.5 w-28"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  autoFocus
                  onBlur={() => handleRenameBlur(tab)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape")
                      handleRenameBlur(tab);
                  }}
                />
              ) : (
                <span
                  className="text-xs mr-1 select-none"
                  onDoubleClick={() => handleRename(tab)}
                >
                  {tab.name}
                </span>
              )}

              <button
                className="ml-1 opacity-50 group-hover:opacity-100 hover:text-red-600 transition text-lg"
                title="Close tab"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* Right Arrow Button */}
        <button
          onClick={scrollRight}
          disabled={!canScrollRight}
          className={`flex-shrink-0 px-3 h-[40px] border-l hover:bg-gray-100 transition ${
            !canScrollRight ? 'opacity-30 ' : 'opacity-100'
          }`}
          title="Scroll right"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-4 w-4" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Plus button */}
        <button
          className="px-3 mb-1 h-[40px] border-r hover:bg-gray-100 text-gray-500 font-bold text-xl flex-shrink-0"
          onClick={addTab}
          title="Add new tab"
        >
          +
        </button>

        {/* Fixed right section with Save button */}
        <div className="flex items-center pr-3 pl-2 flex-shrink-0">
          <button
            className="px-4 py-2 text-center bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium"
            title="Save request"
            onClick={onSave}
          >
            Save
          </button>
        </div>
      </div>

      {/* Warning Modal for Unsaved Changes */}
      {showCloseWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Unsaved Changes
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              You have unsaved changes in this tab. Do you want to close it anyway?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCloseWarning(false);
                  setTabToClose(null);
                }}
                className="px-4 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300 text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => executeCloseTab(tabToClose)}
                className="px-4 py-2 text-sm rounded bg-red-500 hover:bg-red-600 text-white"
              >
                Close Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

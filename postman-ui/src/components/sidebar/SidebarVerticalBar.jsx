export default function SidebarVerticalBar({
  TABS,
  panelOpen,
  setPanelOpen,
  activeTab,
  setActiveTab,
}) {
  return (
    <div className="border-r flex flex-col py-3 w-20 items-center select-none z-50 bg-white">
      {/* Workspace lock icon */}
      <button
        className={`flex flex-col items-center justify-center w-14 h-14 mb-4 rounded transition-all duration-200 hover:bg-blue-200 ${
          panelOpen ? "bg-blue-100" : ""
        }`}
        title="Toggle Workspace"
        onClick={() => setPanelOpen((v) => !v)}
      >
        <img className="w-5 " src="./users.png" alt="" />
      </button>

      {/* Sidebar tabs */}
      <div className="flex flex-col items-center w-full">
        {TABS.map((tab) => (
          <div
            key={tab.key}
            onClick={() => {
              if (panelOpen && activeTab === tab.key) {
                setPanelOpen(false);
              } else {
                setPanelOpen(true);
                setActiveTab(tab.key);
              }
            }}
            className={`flex flex-col items-center justify-center w-full h-14 mb-3 rounded cursor-pointer transition-all duration-200 hover:bg-blue-100 ${
              panelOpen && activeTab === tab.key ? "bg-blue-100" : ""
            }`}
          >
            <div className="flex justify-center">{tab.icon}</div>
            <span className="text-[11px] text-gray-700 mt-1 text-center w-full">
              {tab.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

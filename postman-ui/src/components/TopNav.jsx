import { useState, useEffect } from "react";

const TopNav = ({
  workspaces,
  selectedWorkspace,
  setSelectedWorkspace,
  environments,
  selectedEnvironment,
  setSelectedEnvironment,
  onReuseHistory = () => {},
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showWsDropdown, setShowWsDropdown] = useState(false);
  const [showEnvDropdown, setShowEnvDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = sessionStorage.getItem("user")
    ? JSON.parse(sessionStorage.getItem("user"))
    : { full_name: "User" };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = "/login";
  };

  // --- History search state ---
  const [historySearchOpen, setHistorySearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchMethod, setSearchMethod] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(JSON.parse(localStorage.getItem("history") || "[]"));
  }, [historySearchOpen]);

  // Filter history for modal search
  const filteredHistory = history.filter(
    (item) =>
      (!searchMethod || item.method === searchMethod) &&
      (!searchText || item.url.toLowerCase().includes(searchText.toLowerCase()))
  );

  const handleHistoryShortcut = (e) => {
    if (e.ctrlKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      setHistorySearchOpen(true);
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleHistoryShortcut);
    return () => window.removeEventListener("keydown", handleHistoryShortcut);
  }, []);

  // Get first letter of username
  const userInitial = user.full_name ? user.full_name.charAt(0).toUpperCase() : "U";

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileMenuOpen && !e.target.closest('.mobile-menu') && !e.target.closest('.hamburger-btn')) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  // Close all dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownOpen && !e.target.closest('.user-dropdown')) {
        setDropdownOpen(false);
      }
      if (showWsDropdown && !e.target.closest('.workspace-dropdown')) {
        setShowWsDropdown(false);
      }
      if (showEnvDropdown && !e.target.closest('.environment-dropdown')) {
        setShowEnvDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen, showWsDropdown, showEnvDropdown]);

  return (
    <header className="w-full flex items-center py-2 bg-white h-14 px-3 lg:px-4 shadow-sm justify-between border-b relative">
      {/* Left: Logo/Home + Hamburger on mobile */}
      <div className="flex items-center gap-2 lg:gap-3 min-w-0">
        {/* Hamburger menu - visible on mobile/tablet */}
        <button
          className="hamburger-btn lg:hidden p-1 hover:bg-gray-100 rounded"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Logo/Home */}
        <span className="font-semibold cursor-pointer text-lg whitespace-nowrap">
          Home
        </span>

        {/* Desktop navigation - hidden on mobile/tablet */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Workspace Dropdown */}
          <div className="relative workspace-dropdown">
            <button
              className="font-medium text-gray-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 text-sm"
              onClick={() => setShowWsDropdown(!showWsDropdown)}
            >
              <span className="max-w-[120px] xl:max-w-[200px] truncate">
                {selectedWorkspace ? selectedWorkspace.name : "Workspaces"}
              </span>
              <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {showWsDropdown && (
              <div className="absolute top-full mt-1 left-0 bg-white border rounded-md shadow-lg w-56 z-50 max-h-80 overflow-y-auto">
                {workspaces.length > 0 ? (
                  workspaces.map((ws) => (
                    <div
                      key={ws.workspace_id}
                      onClick={() => {
                        setSelectedWorkspace(ws);
                        setShowWsDropdown(false);
                      }}
                      className={`px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer ${
                        selectedWorkspace?.workspace_id === ws.workspace_id ? "bg-orange-50 text-orange-700 font-medium" : ""
                      }`}
                    >
                      {ws.name}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500">No workspaces</div>
                )}
              </div>
            )}
          </div>

          {/* Environment Dropdown */}
          <div className="relative environment-dropdown">
            <button
              className="font-medium text-gray-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 text-sm border border-gray-300"
              onClick={() => setShowEnvDropdown(!showEnvDropdown)}
            >
              <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              <span className="text-sm max-w-[100px] xl:max-w-[150px] truncate">
                {selectedEnvironment ? selectedEnvironment.name : "No Environment"}
              </span>
              <svg className="w-3 h-3 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {showEnvDropdown && (
              <div className="absolute top-full mt-1 left-0 bg-white border rounded-md shadow-lg w-56 z-50 max-h-80 overflow-y-auto">
                <div
                  onClick={() => {
                    setSelectedEnvironment(null);
                    setShowEnvDropdown(false);
                  }}
                  className={`px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer ${
                    !selectedEnvironment ? "bg-orange-50 text-orange-700 font-medium" : ""
                  }`}
                >
                  No Environment
                </div>
                {environments && environments.length > 0 ? (
                  environments.map((env) => (
                    <div
                      key={env.environment_id}
                      onClick={() => {
                        setSelectedEnvironment(env);
                        setShowEnvDropdown(false);
                      }}
                      className={`px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer ${
                        selectedEnvironment?.environment_id === env.environment_id ? "bg-orange-50 text-orange-700 font-medium" : ""
                      }`}
                    >
                      {env.name}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500">No environments</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center: Search box */}
      <div className="flex-1 flex justify-center min-w-0 px-2 lg:px-4">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Search"
            className="pl-9 pr-16 py-1.5 rounded-md border border-gray-300 bg-white w-full text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
            onFocus={() => setHistorySearchOpen(true)}
          />
          <span className="absolute left-2.5 top-2 text-gray-400 pointer-events-none">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" strokeWidth="2" />
              <path d="M21 21l-4.35-4.35" strokeWidth="2" />
            </svg>
          </span>
          <span className="hidden sm:inline absolute right-2 top-1.5 text-xs px-1.5 py-0.5 bg-gray-100 rounded border border-gray-200 text-gray-600">
            Ctrl K
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 lg:gap-3 min-w-0">
        {/* Invite button - hidden on mobile */}
        <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium rounded px-3 py-1.5 text-sm hidden md:block transition">
          Invite
        </button>

        {/* Search icon for mobile */}
        <button 
          className="md:hidden p-1.5 hover:bg-gray-100 rounded"
          onClick={() => setHistorySearchOpen(true)}
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" strokeWidth="2" />
            <path d="M21 21l-4.35-4.35" strokeWidth="2" />
          </svg>
        </button>

        {/* User dropdown */}
        <div className="relative user-dropdown">
          <button
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-full w-8 h-8 lg:w-auto lg:h-auto lg:rounded lg:px-3 lg:py-1.5 transition flex items-center justify-center text-sm"
            onClick={() => setDropdownOpen((v) => !v)}
          >
            <span className="lg:hidden">{userInitial}</span>
            <span className="hidden lg:inline">{user.full_name}</span>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 z-50 mt-2 w-48 bg-white border rounded-lg shadow-xl py-1">
              <div className="px-4 py-2 border-b">
                <p className="text-sm font-medium text-gray-900">{user.full_name}</p>
                <p className="text-xs text-gray-500">{user.email || 'user@example.com'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center justify-between w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition"
              >
                <span>Sign Out</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile sidebar menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu fixed left-0 top-14 bottom-0 w-64 bg-white border-r shadow-lg z-40 lg:hidden overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Workspace Section */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Workspace</h3>
              <div className="space-y-1">
                {workspaces.length > 0 ? (
                  workspaces.map((ws) => (
                    <div
                      key={ws.workspace_id}
                      onClick={() => {
                        setSelectedWorkspace(ws);
                        setMobileMenuOpen(false);
                      }}
                      className={`px-3 py-2 text-sm rounded cursor-pointer ${
                        selectedWorkspace?.workspace_id === ws.workspace_id 
                          ? "bg-orange-50 text-orange-700 font-medium" 
                          : "hover:bg-gray-50"
                      }`}
                    >
                      {ws.name}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500">No workspaces</div>
                )}
              </div>
            </div>

            {/* Environment Section */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Environment</h3>
              <div className="space-y-1">
                <div
                  onClick={() => {
                    setSelectedEnvironment(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2 text-sm rounded cursor-pointer ${
                    !selectedEnvironment ? "bg-orange-50 text-orange-700 font-medium" : "hover:bg-gray-50"
                  }`}
                >
                  No Environment
                </div>
                {environments && environments.length > 0 ? (
                  environments.map((env) => (
                    <div
                      key={env.environment_id}
                      onClick={() => {
                        setSelectedEnvironment(env);
                        setMobileMenuOpen(false);
                      }}
                      className={`px-3 py-2 text-sm rounded cursor-pointer ${
                        selectedEnvironment?.environment_id === env.environment_id 
                          ? "bg-orange-50 text-orange-700 font-medium" 
                          : "hover:bg-gray-50"
                      }`}
                    >
                      {env.name}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500">No environments</div>
                )}
              </div>
            </div>

            {/* Invite button for mobile */}
            <div className="pt-4 border-t md:hidden">
              <button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium rounded px-4 py-2 text-sm transition">
                Invite
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-30 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* History search modal */}
      {historySearchOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-start pt-4 md:pt-20 px-4">
          <div className="bg-white shadow-2xl rounded-lg w-full max-w-2xl max-h-[90vh] md:max-h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Search History</h2>
              <button
                className="p-1 hover:bg-gray-200 rounded"
                onClick={() => setHistorySearchOpen(false)}
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search inputs */}
            <div className="p-4 border-b bg-white">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  className="border border-gray-300 px-3 py-2 rounded text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Search URL..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  autoFocus
                />
                <select
                  value={searchMethod}
                  onChange={(e) => setSearchMethod(e.target.value)}
                  className="border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 sm:w-32"
                >
                  <option value="">All Methods</option>
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>No matching history found</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredHistory.slice(0, 50).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 hover:bg-orange-50 cursor-pointer transition"
                      onClick={() => {
                        setHistorySearchOpen(false);
                        if (typeof onReuseHistory === "function") onReuseHistory(item);
                      }}
                    >
                      <span className={`font-bold text-xs px-2 py-1 rounded w-fit ${
                        item.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                        item.method === 'POST' ? 'bg-green-100 text-green-700' :
                        item.method === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
                        item.method === 'PATCH' ? 'bg-purple-100 text-purple-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {item.method}
                      </span>
                      <span className="flex-1 truncate text-sm text-gray-700">{item.url}</span>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                        <span className={`px-2 py-0.5 rounded ${
                          item.statusCode >= 200 && item.statusCode < 300 ? 'bg-green-100 text-green-700' :
                          item.statusCode >= 400 ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {item.statusCode}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default TopNav;
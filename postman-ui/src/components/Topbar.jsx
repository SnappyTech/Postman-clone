const Topbar = () => (
  <header className="flex items-center justify-between bg-white h-14 px-6 border-b">
    <div>
      <span className="text-gray-900 font-semibold text-base tracking-wide">My Workspace</span>
    </div>
    <div className="flex items-center gap-4">
      <button className="px-3 py-1 rounded transition hover:bg-gray-100 text-gray-600" title="Settings">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 6v6l4 2">
          </path>
        </svg>
      </button>
      <img src="/postmanicon.png" alt="Avatar" className="w-8 h-8 rounded-full border border-gray-300"/>
    </div>
  </header>
);

export default Topbar;

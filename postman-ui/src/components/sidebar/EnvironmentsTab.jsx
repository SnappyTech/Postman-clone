export default function EnvironmentsTab({
  environments,
  openNewEnvTab,
  onEnvironmentClick,  
  environmentMenuId,
  setEnvironmentMenuId,
  setShowEnvironmentRenameModal,
  setRenameEnvironmentValue,
  setTargetEnvironment,
  setShowDeleteModal,
  setTargetDeleteType,
  setTargetToDelete,
}) {
  return (
    <div className="p-2 text-sm text-gray-800">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-semibold">Environments</span>
        <button
          onClick={() => openNewEnvTab()}
          className="flex items-center gap-1 px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
          title="Create new environment"
        >
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M12 4v16m8-8H4" />
          </svg>
          New
        </button>
      </div>

      {environments.length === 0 ? (
        <div className="text-gray-400 px-2">No environments found</div>
      ) : (
        environments.map((env) => (
          <div
            key={env.environment_id}
            className="relative p-2 bg-gray-50 rounded border mb-2 cursor-pointer flex items-center justify-between hover:bg-gray-100"
            title={env.name}
            onClick={() => {
              if (onEnvironmentClick) onEnvironmentClick(env);
            }}
          >
            <span>{env.name}</span>
            <div className="flex items-center gap-1">
              {/* Three dots button */}
              <button
                className="text-gray-500 hover:text-gray-900 px-2"
                title="More"
                onClick={(e) => {
                  e.stopPropagation();
                  setEnvironmentMenuId(
                    environmentMenuId === env.environment_id
                      ? null
                      : env.environment_id
                  );
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <circle cx="4" cy="10" r="1.5" />
                  <circle cx="10" cy="10" r="1.5" />
                  <circle cx="16" cy="10" r="1.5" />
                </svg>
              </button>

              {/* Dropdown for rename/delete */}
              {environmentMenuId === env.environment_id && (
                <div className="absolute bg-white rounded shadow z-50 py-1 mt-[100px] right-0 text-sm min-w-[100px] border">
                  <button
                    className="block w-full text-left px-4 py-1 hover:bg-gray-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowEnvironmentRenameModal(true);
                      setRenameEnvironmentValue(env.name);
                      setTargetEnvironment(env);
                      setEnvironmentMenuId(null);
                    }}
                  >
                    Rename
                  </button>
                  <button
                    className="block w-full text-left px-4 py-1 text-red-600 hover:bg-gray-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteModal(true);
                      setTargetDeleteType("environment");
                      setTargetToDelete(env);
                      setEnvironmentMenuId(null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

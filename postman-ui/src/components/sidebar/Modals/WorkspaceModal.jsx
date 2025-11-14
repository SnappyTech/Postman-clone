export default function WorkspaceModal({
  showModal,
  setShowModal,
  workspaceName,
  setWorkspaceName,
  handleCreateWorkspace,
}) {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">
          Create New Workspace
        </h2>
        <input
          type="text"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          placeholder="Workspace name"
          className="w-full border rounded px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setShowModal(false)}
            className="px-3 py-1 text-sm rounded bg-gray-100 hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateWorkspace}
            className="px-3 py-1 text-sm rounded bg-orange-500 text-white hover:bg-orange-600"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

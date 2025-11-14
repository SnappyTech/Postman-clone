export default function RenameEnvironmentModal({
  showEnvironmentRenameModal,
  setShowEnvironmentRenameModal,
  renameEnvironmentValue,
  setRenameEnvironmentValue,
  handleRenameEnvironment,
}) {
  if (!showEnvironmentRenameModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">
          Rename Environment
        </h2>
        <input
          type="text"
          value={renameEnvironmentValue}
          onChange={(e) => setRenameEnvironmentValue(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm mb-3"
          placeholder="New environment name"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setShowEnvironmentRenameModal(false)}
            className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleRenameEnvironment}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

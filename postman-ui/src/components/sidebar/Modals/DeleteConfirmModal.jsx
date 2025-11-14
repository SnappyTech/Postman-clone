export default function DeleteConfirmModal({
  showDeleteModal,
  setShowDeleteModal,
  targetDeleteType,
  handleConfirmDelete,
}) {
  if (!showDeleteModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">
          Confirm Delete
        </h2>
        <p className="mb-4">
          Are you sure you want to delete this{" "}
          <span className="font-bold">{targetDeleteType}</span>?
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDelete}
            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

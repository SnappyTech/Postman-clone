export default function RequestModal({
  showRequestModal,
  setShowRequestModal,
  requestForm,
  setRequestForm,
  targetCollection,
  user,
  createRequest,
  fetchRequests,
  showToast,
}) {
  if (!showRequestModal) return null;

  const handleCreate = async () => {
    // Only name is required 
    if (!requestForm.name) {
      alert("Request name is required");
      return;
    }
    try {
      await createRequest({
        collection_id: targetCollection.collection_id,
        created_by: user.user_id,
        name: requestForm.name,
        method: requestForm.method || "GET",  
        url: "",  //  Empty URL - filled later in API bar
      });
      setShowRequestModal(false);
      fetchRequests(targetCollection.collection_id);
      showToast("Request created successfully", "success");
    } catch (err) {
      showToast(err.message || "Failed to create request", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">
          Create New Request
        </h2>
        
        {/* Request Name Input */}
        <input
          type="text"
          placeholder="Request name (e.g., Get Users)"
          value={requestForm.name}
          onChange={(e) =>
            setRequestForm((prev) => ({ ...prev, name: e.target.value }))
          }
          className="w-full border rounded px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
          autoFocus
        />
        
     
        <select
          value={requestForm.method || "GET"}
          onChange={(e) =>
            setRequestForm((prev) => ({ ...prev, method: e.target.value }))
          }
          className="w-full border rounded px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
        >
          <option>GET</option>
          <option>POST</option>
          <option>PATCH</option>
          <option>DELETE</option>
        </select>

        

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={() => setShowRequestModal(false)}
            className="px-4 py-2 text-sm bg-gray-100 rounded hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm bg-orange-500 text-white rounded hover:bg-orange-600"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

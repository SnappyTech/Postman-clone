import { useState } from "react";
import { createCollection } from "../../api/service";

export default function CollectionsTab({
  collections,
  requests,
  setSelectedCollection,
  setSelectedRequest,
  setShowRequestModal,
  setTargetCollection,
  setRequestForm,
  collectionMenuId,
  setCollectionMenuId,
  setShowRenameModal,
  setRenameValue,
  setShowDeleteModal,
  setTargetDeleteType,
  setTargetToDelete,
  setShowRequestRenameModal,
  setTargetRequest,
  setRenameRequestValue,
  selectedWorkspace,
  user,
  onCollectionCreated,
  onRequestClick,
  onRequestRenamed,  // For syncing renames
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  
  // Track which request is being renamed inline
  const [editingRequestId, setEditingRequestId] = useState(null);
  const [editingRequestName, setEditingRequestName] = useState("");

  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      alert("Collection name cannot be empty!");
      return;
    }

    const storedUser = JSON.parse(sessionStorage.getItem("user"));
    const userId = storedUser?.user_id || user?.user_id;

    if (!userId) {
      alert("User not found. Please log in again.");
      return;
    }

    if (!selectedWorkspace?.workspace_id) {
      alert("Please select a workspace first.");
      return;
    }

    const collectionData = {
      name: newCollectionName.trim(),
      workspace_id: selectedWorkspace.workspace_id,
      created_by: userId,
      description: "",
    };

    //console.log("Creating collection with data:", collectionData);

    try {
      await createCollection(collectionData);

      setShowCreateModal(false);
      setNewCollectionName("");

      if (typeof onCollectionCreated === "function") {
        onCollectionCreated();
      }
    } catch (err) {
      console.error("Error creating collection:", err);
      console.error("Error response:", err.response?.data);
      alert("Failed to create collection: " + (err.response?.data?.message || err.message));
    }
  };

  // Handle inline rename
  const handleStartRename = (req) => {
    setEditingRequestId(req.request_id);
    setEditingRequestName(req.name);
  };

  const handleFinishRename = async (req) => {
    if (!editingRequestName.trim()) {
      setEditingRequestId(null);
      return;
    }

    // Call the parent handler to sync everywhere
    if (typeof onRequestRenamed === "function") {
      onRequestRenamed(req.request_id, editingRequestName.trim());
    }

    setEditingRequestId(null);
  };

  const handleCancelRename = () => {
    setEditingRequestId(null);
    setEditingRequestName("");
  };

  return (
    <div className="p-2 text-sm text-gray-800">
      {/* Header with Create Button */}
      <div className="mb-3 flex items-center justify-between">
        <span className="font-semibold">Collections</span>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1 px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
          title="Create new collection"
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

      {collections.length === 0 ? (
        <div className="text-gray-400 px-2">No collections found</div>
      ) : (
        collections.map((col) => (
          <div key={col.collection_id}>
            <div className="flex items-center bg-gray-50 rounded border mb-1 px-2 py-2 relative">
              <span className="flex-1">{col.name}</span>
              <button
                onClick={() => {
                  setTargetCollection(col);
                  setRequestForm({ name: "", method: "GET", url: "" });
                  setShowRequestModal(true);
                }}
                title="Add new request"
                className="ml-2 text-green-600 hover:text-green-900"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                className="ml-2 text-gray-500 hover:text-gray-900 px-2"
                title="More"
                onClick={() =>
                  setCollectionMenuId(
                    collectionMenuId === col.collection_id
                      ? null
                      : col.collection_id
                  )
                }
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

              {collectionMenuId === col.collection_id && (
                <div className="absolute bg-white rounded shadow z-50 py-1 mt-[100px] right-0 text-sm min-w-[100px] border">
                  <button
                    className="block w-full text-left px-4 py-1 hover:bg-gray-100"
                    onClick={() => {
                      setShowRenameModal(true);
                      setRenameValue(col.name);
                      setCollectionMenuId(null);
                      setTargetCollection(col);
                    }}
                  >
                    Rename
                  </button>
                  <button
                    className="block w-full text-left px-4 py-1 text-red-600 hover:bg-gray-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteModal(true);
                      setTargetDeleteType("collection");
                      setTargetToDelete(col);
                      setCollectionMenuId(null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="ml-5">
              {(requests[col.collection_id] || []).map((req) => (
                <div
                  key={req.request_id}
                  className="flex items-center justify-between my-1 p-1 pl-3 bg-white border rounded cursor-pointer hover:bg-gray-50 group"
                  onClick={() => {
                    if (editingRequestId === req.request_id) return; // Don't navigate while editing
                    setSelectedCollection(col);
                    setSelectedRequest(req);
                    if (typeof onRequestClick === "function") {
                      onRequestClick(req);
                    }
                  }}
                >
                  {/* Inline editable name */}
                  {editingRequestId === req.request_id ? (
                    <input
                      type="text"
                      value={editingRequestName}
                      onChange={(e) => setEditingRequestName(e.target.value)}
                      onBlur={() => handleFinishRename(req)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleFinishRename(req);
                        if (e.key === "Escape") handleCancelRename();
                      }}
                      className="flex-1 border rounded px-2 py-0.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="truncate flex-1">{req.name}</span>
                  )}

                  {/*  Icons appear on hover - Pencil & Trash */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Pencil icon for rename */}
                    <button
                      title="Rename request"
                      className="text-gray-400 hover:text-blue-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartRename(req);
                      }}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>

                    {/* Trash icon for delete */}
                    <button
                      title="Delete request"
                      className="text-gray-400 hover:text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteModal(true);
                        setTargetDeleteType("request");
                        setTargetToDelete(req);
                      }}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Create Collection Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80">
            <h2 className="text-lg font-semibold mb-3 text-gray-800">
              Create New Collection
            </h2>
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="Collection name"
              className="w-full border rounded px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateCollection();
              }}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCollectionName("");
                }}
                className="px-3 py-1 text-sm rounded bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCollection}
                className="px-3 py-1 text-sm rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

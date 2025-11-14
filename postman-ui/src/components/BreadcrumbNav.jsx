import { useState } from "react";

const BreadcrumbNav = ({
  collectionName,
  requestName,
  selectedCollection,
  selectedRequest,
  onRenameCollection,
  onRenameRequest,
}) => {
  const [editingCollection, setEditingCollection] = useState(false);
  const [editingRequest, setEditingRequest] = useState(false);
  const [collectionValue, setCollectionValue] = useState("");
  const [requestValue, setRequestValue] = useState("");

  const handleCollectionClick = () => {
    if (selectedCollection) {
      setCollectionValue(collectionName);
      setEditingCollection(true);
    }
  };

  const handleRequestClick = () => {
    if (selectedRequest) {
      setRequestValue(requestName);
      setEditingRequest(true);
    }
  };

  const handleCollectionSave = () => {
    if (collectionValue.trim() && selectedCollection) {
      onRenameCollection(selectedCollection.collection_id, collectionValue.trim());
    }
    setEditingCollection(false);
  };

  const handleRequestSave = () => {
    if (requestValue.trim() && selectedRequest) {
      onRenameRequest(selectedRequest.request_id, requestValue.trim());
    }
    setEditingRequest(false);
  };

  return (
    <div className="flex items-center px-2  pb-1 bg-white text-gray-700 text-[15px] select-none">
      <img className="w-6 h-6" src="/http.png" alt="HTTP" />

      {/* Collection Name - Editable */}
      {editingCollection ? (
        <input
          value={collectionValue}
          onChange={(e) => setCollectionValue(e.target.value)}
          onBlur={handleCollectionSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCollectionSave();
            if (e.key === "Escape") setEditingCollection(false);
          }}
          className="border rounded px-2 py-1 text-sm mr-1"
          style={{ width: `${Math.max(collectionValue.length * 8, 100)}px` }}
          autoFocus
        />
      ) : (
        <span
          className={`opacity-80 text-sm ${
            selectedCollection ? "cursor-pointer  hover:bg-gray-100 px-2 py-1 rounded" : ""
          }`}
          onClick={handleCollectionClick}
        >
          {collectionName || "No collection selected"}
        </span>
      )}

      <span className="mx-1 opacity-60">/</span>

      {/* Request Name - Editable */}
      {editingRequest ? (
        <input
          value={requestValue}
          onChange={(e) => setRequestValue(e.target.value)}
          onBlur={handleRequestSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleRequestSave();
            if (e.key === "Escape") setEditingRequest(false);
          }}
          className="border rounded px-2 py-1 text-sm font-semibold"
          style={{ width: `${Math.max(requestValue.length * 8, 100)}px` }}
          autoFocus
        />
      ) : (
        <span
          className={`font-semibold text-sm ${
            selectedRequest ? "cursor-pointer hover:bg-gray-100 px-2 py-1 rounded" : ""
          }`}
          onClick={handleRequestClick}
        >
          {requestName || "No request selected"}
        </span>
      )}

      <button className="ml-3 opacity-70 hover:opacity-100" title="Copy Link">
        <img className="w-3" src="/chain.png" alt="" />
      </button>
    </div>
  );
};

export default BreadcrumbNav;

import CollectionsTab from "./CollectionsTab";
import EnvironmentsTab from "./EnvironmentsTab";
import HistoryTab from "./HistoryTab";
import DeleteWorkspaceModal from "./Modals/DeleteWorkspaceModal";
import { useState } from "react";

export default function SidebarPanel({
  sidebarRef,
  panelOpen,
  width,
  MIN_WIDTH,
  MAX_WIDTH,
  isResizing,
  startResizing,
  selectedWorkspace,
  setShowModal,
  activeTab,
  collections,
  environments,
  history,
  setHistory,
  dbHistory,
  setDbHistory,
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
  environmentMenuId,
  setEnvironmentMenuId,
  setShowEnvironmentRenameModal,
  setRenameEnvironmentValue,
  setTargetEnvironment,
  openNewEnvTab,
  onEnvironmentClick,
  searchText,
  setSearchText,
  searchMethod,
  setSearchMethod,
  onReuseHistory,
  onRequestClick,
  onRequestRenamed,
  user,
  fetchCollections,
  fetchRequests,
  showToast,
}) {
  const [showDeleteWorkspaceModal, setShowDeleteWorkspaceModal] = useState(false);

  const handleWorkspaceDeleted = () => {
    setShowDeleteWorkspaceModal(false);
    window.location.reload(); // Refresh to update workspace list
  };

  return (
    <div
      ref={sidebarRef}
      className={`bg-white border-r flex flex-col transition-all duration-200 shadow z-30
        fixed md:static top-0 left-16 h-full
        ${panelOpen ? "block" : "hidden md:flex"}
      `}
      style={{
        width: panelOpen ? `${width}px` : "0px",
        minWidth: panelOpen ? MIN_WIDTH : 0,
        maxWidth: MAX_WIDTH,
        transition: isResizing ? "none" : "width 0.2s ease",
        overflow: "hidden",
      }}
    >
      {/* Drag handle (right edge) */}
      <div
        onMouseDown={startResizing}
        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hidden md:block"
      />

      {/* Header */}
      <div className="flex flex-wrap items-center px-3 py-3 border-b text-gray-800 text-[15px] gap-2">
        {/* Workspace Name */}
        <div className="flex items-center gap-2 min-w-[150px]">
          <svg
            className="w-5 h-5 text-orange-400 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <rect x="7" y="10" width="10" height="8" rx="2" />
            <path d="M9 10V7a3 3 0 0 1 6 0v3" />
          </svg>
          <span className="font-bold truncate">
            {selectedWorkspace ? selectedWorkspace.name : "No workspace selected"}
          </span>
        </div>

        {/* Buttons - Collapse when sidebar collapses */}
        <div
          className={`flex items-center gap-2 flex-wrap ml-auto flex-shrink-0 transition-all duration-200 ${
            panelOpen ? "opacity-100 scale-100" : "opacity-0 scale-0"
          }`}
          style={{
            transformOrigin: "right center",
          }}
        >
          <button
            onClick={() => setShowModal(true)}
            className="px-2 py-1 bg-gray-100 rounded text-xs font-semibold hover:bg-gray-200"
          >
            New
          </button>
          <button className="px-2 py-1 bg-gray-100 rounded text-xs font-semibold hover:bg-gray-200">
            Import
          </button>

          {selectedWorkspace && (
            <button
              onClick={() => setShowDeleteWorkspaceModal(true)}
              className="p-1 hover:bg-red-50 rounded text-red-600"
              title="Delete workspace"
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
          )}
        </div>
      </div>

      {/* Tabs content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === "collections" && (
          <CollectionsTab
            collections={collections}
            requests={requests}
            setSelectedCollection={setSelectedCollection}
            setSelectedRequest={setSelectedRequest}
            setShowRequestModal={setShowRequestModal}
            setTargetCollection={setTargetCollection}
            setRequestForm={setRequestForm}
            collectionMenuId={collectionMenuId}
            setCollectionMenuId={setCollectionMenuId}
            setShowRenameModal={setShowRenameModal}
            setRenameValue={setRenameValue}
            setShowDeleteModal={setShowDeleteModal}
            setTargetDeleteType={setTargetDeleteType}
            setTargetToDelete={setTargetToDelete}
            setShowRequestRenameModal={setShowRequestRenameModal}
            setTargetRequest={setTargetRequest}
            setRenameRequestValue={setRenameRequestValue}
            selectedWorkspace={selectedWorkspace}
            user={user}
            onCollectionCreated={fetchCollections}
            onRequestClick={onRequestClick}
            onRequestRenamed={onRequestRenamed}
          />
        )}

        {activeTab === "environments" && (
          <EnvironmentsTab
            environments={environments}
            openNewEnvTab={openNewEnvTab}
            onEnvironmentClick={onEnvironmentClick}
            environmentMenuId={environmentMenuId}
            setEnvironmentMenuId={setEnvironmentMenuId}
            setShowEnvironmentRenameModal={setShowEnvironmentRenameModal}
            setRenameEnvironmentValue={setRenameEnvironmentValue}
            setTargetEnvironment={setTargetEnvironment}
            setShowDeleteModal={setShowDeleteModal}
            setTargetDeleteType={setTargetDeleteType}
            setTargetToDelete={setTargetToDelete}
          />
        )}

        {activeTab === "history" && (
          <HistoryTab
            history={history}
            setHistory={setHistory}
            dbHistory={dbHistory}
            setDbHistory={setDbHistory}
            searchText={searchText}
            setSearchText={setSearchText}
            searchMethod={searchMethod}
            setSearchMethod={setSearchMethod}
            onReuseHistory={onReuseHistory}
            user={user}
          />
        )}
      </div>

      <DeleteWorkspaceModal
        showModal={showDeleteWorkspaceModal}
        setShowModal={setShowDeleteWorkspaceModal}
        workspace={selectedWorkspace}
        onDeleted={handleWorkspaceDeleted}
      />
    </div>
  );
}

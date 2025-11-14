import { useState, useEffect, useRef } from "react";
import SidebarVerticalBar from "./SidebarVerticalBar";
import SidebarPanel from "./SidebarPanel";
import WorkspaceModal from "./Modals/WorkspaceModal";
import RequestModal from "./Modals/RequestModal";
import RenameCollectionModal from "./Modals/RenameCollectionModal";
import RenameRequestModal from "./Modals/RenameRequestModal";
import RenameEnvironmentModal from "./Modals/RenameEnvironmentModal";
import DeleteConfirmModal from "./Modals/DeleteConfirmModal";
import {
  getRequestsByCollection,
  createRequest,
  deleteRequest,
  renameRequest,
  renameCollection,
  deleteCollection,
  createWorkspace,
  renameEnvironment,
  deleteEnvironment,
} from "../../api/service";

const TABS = [
  {
    key: "collections",
    label: "Collections",
    icon: <img src="/collection.png" alt="Collections" className="w-5 h-5" />,
  },
  {
    key: "environments",
    label: "Environments",
    icon: <img src="/cast.png" alt="Environments" className="w-5 h-5" />,
  },
  {
    key: "flows",
    label: "Flows",
    icon: <img src="/work.png" alt="History" className="w-6 h-6" />,
  },
  {
    key: "history",
    label: "History",
    icon: <img src="/history.png" alt="History" className="w-5 h-5" />,
  },
];

export default function Sidebar({
  workspaces,
  selectedWorkspace,
  setSelectedWorkspace,
  collections,
  environments,
  onWorkspaceCreated,
  setSelectedCollection,
  setSelectedRequest,
  openNewEnvTab,
  history: propHistory,
  onReuseHistory,
  onRequestClick,
  onRequestRenamed,
  onEnvironmentClick,
  onDeleteRequest,
  onDeleteCollection,
}) {
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem("history");
    return saved ? JSON.parse(saved) : [];
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetDeleteType, setTargetDeleteType] = useState("");
  const [targetToDelete, setTargetToDelete] = useState(null);

  const [environmentMenuId, setEnvironmentMenuId] = useState(null);
  const [showEnvironmentRenameModal, setShowEnvironmentRenameModal] =
    useState(false);
  const [renameEnvironmentValue, setRenameEnvironmentValue] = useState("");
  const [targetEnvironment, setTargetEnvironment] = useState(null);

  const sidebarRef = useRef(null);
  const [width, setWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);
  const MIN_WIDTH = 220;
  const MAX_WIDTH = 500;

  const [showRequestRenameModal, setShowRequestRenameModal] = useState(false);
  const [renameRequestValue, setRenameRequestValue] = useState("");
  const [targetRequest, setTargetRequest] = useState(null);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    name: "",
    method: "GET",
    url: "",
  });
  const [targetCollection, setTargetCollection] = useState(null);
  const [collectionMenuId, setCollectionMenuId] = useState(null);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("collections");
  const [showModal, setShowModal] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");

  const user = sessionStorage.getItem("user")
    ? JSON.parse(sessionStorage.getItem("user"))
    : null;

  const [requests, setRequests] = useState({});
  const [toast, setToast] = useState({ message: "", type: "", visible: false });

  const [searchText, setSearchText] = useState("");
  const [searchMethod, setSearchMethod] = useState("");

  const [dbHistory, setDbHistory] = useState([]);

  useEffect(() => {
    if (activeTab === "history" && user?.user_id) {
      setHistory(JSON.parse(localStorage.getItem("history") || "[]"));
    }
  }, [activeTab, user?.user_id]);

  useEffect(() => {
    if (collections.length > 0) {
      collections.forEach((col) => fetchRequests(col.collection_id));
    }
  }, [collections]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", handleResizing);
      window.addEventListener("mouseup", stopResizing);
    } else {
      window.removeEventListener("mousemove", handleResizing);
      window.removeEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", handleResizing);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing]);

  const fetchCollections = async () => {
    if (typeof onWorkspaceCreated === "function") {
      onWorkspaceCreated();
    }
  };

  const fetchRequests = async (collectionId) => {
    try {
      const data = await getRequestsByCollection(collectionId);
      setRequests((prev) => ({ ...prev, [collectionId]: data }));
    } catch (err) {
      console.error(err);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 3000);
  };

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) return alert("Workspace name cannot be empty!");
    try {
      await createWorkspace({
        name: workspaceName.trim(),
        owner_id: user.user_id,
        visibility: "public",
      });
      setShowModal(false);
      setWorkspaceName("");
      if (typeof onWorkspaceCreated === "function") onWorkspaceCreated();
    } catch (err) {
      console.error("Error creating workspace:", err);
      alert("Error creating workspace");
    }
  };

  const handleRenameCollection = async () => {
    if (!renameValue.trim()) return;
    try {
      await renameCollection(
        targetCollection.collection_id,
        renameValue.trim()
      );
      setShowRenameModal(false);
      if (typeof onWorkspaceCreated === "function") onWorkspaceCreated();
    } catch (err) {
      console.error(err);
    }
  };

  //  Notify Workspace to sync everywhere
  const handleRenameRequest = async () => {
    if (!renameRequestValue.trim() || !targetRequest) return;
    try {
      await renameRequest(targetRequest.request_id, renameRequestValue.trim());
      setShowRequestRenameModal(false);
      fetchRequests(targetRequest.collection_id);
      showToast("Request renamed successfully", "success");

      // Notify Workspace to sync everywhere (breadcrumb, tabs)
      if (typeof onRequestRenamed === "function") {
        onRequestRenamed(targetRequest.request_id, renameRequestValue.trim());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRenameEnvironment = async () => {
    if (!renameEnvironmentValue.trim() || !targetEnvironment) return;
    try {
      await renameEnvironment(
        targetEnvironment.environment_id,
        renameEnvironmentValue.trim()
      );
      setShowEnvironmentRenameModal(false);
      if (typeof onWorkspaceCreated === "function") onWorkspaceCreated();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      if (targetDeleteType === "request") {
        await deleteRequest(targetToDelete.request_id);
        fetchRequests(targetToDelete.collection_id);

        if (typeof onDeleteRequest === "function") {
          onDeleteRequest(targetToDelete.request_id);
        }
      } else if (targetDeleteType === "collection") {
        await deleteCollection(targetToDelete.collection_id);
        if (typeof onWorkspaceCreated === "function") onWorkspaceCreated();

        if (typeof onDeleteCollection === "function") {
          onDeleteCollection(targetToDelete.collection_id);
        }
      } else if (targetDeleteType === "environment") {
        await deleteEnvironment(targetToDelete.environment_id);
        if (typeof onWorkspaceCreated === "function") onWorkspaceCreated();
      }

      setShowDeleteModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const startResizing = (e) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const stopResizing = () => {
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };

  const handleResizing = (e) => {
    if (!isResizing || !sidebarRef.current) return;
    const rect = sidebarRef.current.getBoundingClientRect();
    const newWidth = e.clientX - rect.left;
    if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
      setWidth(newWidth);
    } else if (newWidth < MIN_WIDTH) {
      setWidth(MIN_WIDTH);
    } else if (newWidth > MAX_WIDTH) {
      setWidth(MAX_WIDTH);
    }
  };

  const resize = (e) => {
    if (!isResizing.current) return;
    const newWidth =
      e.clientX - sidebarRef.current.getBoundingClientRect().left;

    // ✅ Limit the dragging width here
    if (newWidth > MIN_WIDTH && newWidth < MAX_WIDTH) {
      setWidth(newWidth);
    }
  };

  return (
    <div className="flex h-full relative">
      <button
        className="absolute top-2 left-2 z-50 md:hidden p-2 bg-white rounded shadow"
        onClick={() => setPanelOpen(true)}
        aria-label="Open Sidebar"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <SidebarVerticalBar
        TABS={TABS}
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <SidebarPanel
        sidebarRef={sidebarRef}
        panelOpen={panelOpen}
        width={width}
        MIN_WIDTH={MIN_WIDTH}
        MAX_WIDTH={MAX_WIDTH}
        isResizing={isResizing}
        startResizing={startResizing}
        selectedWorkspace={selectedWorkspace}
        setShowModal={setShowModal}
        activeTab={activeTab}
        collections={collections}
        environments={environments}
        history={history}
        setHistory={setHistory}
        dbHistory={dbHistory}
        setDbHistory={setDbHistory}
        requests={requests}
        fetchCollections={fetchCollections}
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
        environmentMenuId={environmentMenuId}
        setEnvironmentMenuId={setEnvironmentMenuId}
        setShowEnvironmentRenameModal={setShowEnvironmentRenameModal}
        setRenameEnvironmentValue={setRenameEnvironmentValue}
        onEnvironmentClick={onEnvironmentClick}
        setTargetEnvironment={setTargetEnvironment}
        openNewEnvTab={openNewEnvTab}
        searchText={searchText}
        setSearchText={setSearchText}
        searchMethod={searchMethod}
        setSearchMethod={setSearchMethod}
        onReuseHistory={onReuseHistory}
        onRequestClick={onRequestClick}
        onRequestRenamed={onRequestRenamed}
        user={user}
        fetchRequests={fetchRequests}
        showToast={showToast}
      />

      <WorkspaceModal
        showModal={showModal}
        setShowModal={setShowModal}
        workspaceName={workspaceName}
        setWorkspaceName={setWorkspaceName}
        handleCreateWorkspace={handleCreateWorkspace}
      />

      <RequestModal
        showRequestModal={showRequestModal}
        setShowRequestModal={setShowRequestModal}
        requestForm={requestForm}
        setRequestForm={setRequestForm}
        targetCollection={targetCollection}
        user={user}
        createRequest={createRequest}
        fetchRequests={fetchRequests}
        showToast={showToast}
      />

      <RenameCollectionModal
        showRenameModal={showRenameModal}
        setShowRenameModal={setShowRenameModal}
        renameValue={renameValue}
        setRenameValue={setRenameValue}
        handleRenameCollection={handleRenameCollection}
      />

      <RenameRequestModal
        showRequestRenameModal={showRequestRenameModal}
        setShowRequestRenameModal={setShowRequestRenameModal}
        renameRequestValue={renameRequestValue}
        setRenameRequestValue={setRenameRequestValue}
        handleRenameRequest={handleRenameRequest}
      />

      <RenameEnvironmentModal
        showEnvironmentRenameModal={showEnvironmentRenameModal}
        setShowEnvironmentRenameModal={setShowEnvironmentRenameModal}
        renameEnvironmentValue={renameEnvironmentValue}
        setRenameEnvironmentValue={setRenameEnvironmentValue}
        handleRenameEnvironment={handleRenameEnvironment}
      />

      <DeleteConfirmModal
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
        targetDeleteType={targetDeleteType}
        handleConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}

import { useState, useEffect } from "react";
import {
  getUserWorkspaces,
  getCollectionsByWorkspace,
  getEnvironmentsByWorkspace,
  renameCollection,
  renameRequest,
  updateRequest,
} from "../api/service";
import axios from "axios";
import Sidebar from "../components/sidebar/Sidebar";
import TopNav from "../components/TopNav";
import RequestTabs from "../components/RequestTabs";
import BreadcrumbNav from "../components/BreadcrumbNav";
import ParamsTab from "../components/TabContent/ParamsTab";
import AuthorizationTab from "../components/TabContent/AuthorizationTab";
import HeadersTab from "../components/TabContent/HeadersTab";
import BodyTab from "../components/TabContent/BodyTab";
import SettingsTab from "../components/TabContent/SettingsTab";
import ResponsePanel from "../components/ResponsePanel";
import EnvironmentEditor from "../components/EnvironmentEditor";

const tabList = ["Params", "Authorization", "Headers", "Body", "Settings"];
//  Replace {{variables}} with actual values from environment
const replaceVariables = (text, environmentVariables) => {
  if (!text || !environmentVariables) return text;
  let result = text;
  environmentVariables.forEach((variable) => {
    const regex = new RegExp(`{{${variable.var_key}}}`, "g");
    result = result.replace(regex, variable.var_value);
  });
  return result;
};

const Workspace = () => {
  const [history, setHistory] = useState(() =>
    JSON.parse(localStorage.getItem("history") || "[]")
  );

  const [tabs, setTabs] = useState([
    {
      id: 1,
      method: "GET",
      name: "get request",
      active: true,
      url: "",
      body: "",
      hasUnsavedChanges: false,
    },
    {
      id: 2,
      method: "POST",
      name: "create",
      active: false,
      url: "",
      body: "",
      hasUnsavedChanges: false,
    },
    {
      id: 3,
      method: "PATCH",
      name: "update",
      active: false,
      url: "",
      body: "",
      hasUnsavedChanges: false,
    },
  ]);
  //Environment states
  const [selectedEnvironment, setSelectedEnvironment] = useState(null);
  const [environmentVariables, setEnvironmentVariables] = useState([]);

  const [requests, setRequests] = useState({});
  const [activeRequest, setActiveRequest] = useState(null);

  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);

  const [collections, setCollections] = useState([]);
  const [environments, setEnvironments] = useState([]);

  const [envTabs, setEnvTabs] = useState([]);
  const [activeEnvTabId, setActiveEnvTabId] = useState(null);

  const [selectedCollection, setSelectedCollection] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [historyRequestName, setHistoryRequestName] = useState(null);

  const [activeTab, setActiveTab] = useState("Params");
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [response, setResponse] = useState("");
  const [statusCode, setStatusCode] = useState();
  const [statusText, setStatusText] = useState();
  const [responseTime, setResponseTime] = useState();
  const [responseHeaders, setResponseHeaders] = useState();
  const [rawResponse, setRawResponse] = useState();
  const [authInfo, setAuthInfo] = useState({
    authType: "",
    token: "",
    username: "",
    password: "",
  });

  const [bodyType, setBodyType] = useState("raw");
  const [rawSubtype, setRawSubtype] = useState("Text");
  const [rawBody, setRawBody] = useState("");
  const [rows, setRows] = useState([
    { id: 1, key: "", value: "", description: "", vtype: "Text" },
  ]);
  const [file, setFile] = useState(null);

  const user = sessionStorage.getItem("user")
    ? JSON.parse(sessionStorage.getItem("user"))
    : null;

  //  Track changes and update tab state - preserve unsaved flag
  useEffect(() => {
    setTabs((prevTabs) =>
      prevTabs.map((t) => {
        if (!t.active) return t;

        // Store original saved state when first loaded
        const savedMethod = t.savedMethod || t.method;
        const savedUrl = t.savedUrl || t.url;
        const savedBody = t.savedBody || t.body;

        // Check if different from ORIGINAL saved state
        const hasChanges =
          savedMethod !== method || savedUrl !== url || savedBody !== rawBody;

        return {
          ...t,
          method: method, // Current state
          url: url,
          body: rawBody,
          savedMethod, //Preserve original state
          savedUrl,
          savedBody,
          hasUnsavedChanges: hasChanges && t.request_id, // Only for saved requests
        };
      })
    );
  }, [method, url, rawBody]);

  // Fetch environment variables when environment is selected
  useEffect(() => {
    const fetchEnvironmentVariables = async () => {
      if (!selectedEnvironment?.environment_id) {
        setEnvironmentVariables([]);
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost:3000/api/environments/${selectedEnvironment.environment_id}/variables`
        );
        setEnvironmentVariables(res.data);
        //console.log("Environment variables loaded:", res.data);
      } catch (err) {
        //console.error("Failed to load environment variables:", err);
        setEnvironmentVariables([]);
      }
    };

    fetchEnvironmentVariables();
  }, [selectedEnvironment]);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    // if (token) {
    //   console.log("Token found in session storage:", token);
    // } else {
    //   console.warn(" No token found in session storage");
    // }
  }, []);

  const fetchWorkspaces = async () => {
    if (!user?.user_id) return;
    try {
      const data = await getUserWorkspaces(user.user_id);
      setWorkspaces(data);
      setSelectedWorkspace(
        (prev) => prev || (data.length > 0 ? data[0] : null)
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, [user?.user_id]);

  const fetchCollections = async () => {
    if (!selectedWorkspace) return;
    try {
      const data = await getCollectionsByWorkspace(
        selectedWorkspace.workspace_id
      );
      setCollections(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEnvironments = async () => {
    if (!selectedWorkspace) return;
    try {
      const data = await getEnvironmentsByWorkspace(
        selectedWorkspace.workspace_id
      );
      setEnvironments(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!selectedWorkspace) {
      setCollections([]);
      setEnvironments([]);
      return;
    }
    fetchCollections();
    fetchEnvironments();
  }, [selectedWorkspace]);

  useEffect(() => {
    if (selectedRequest) {
      setHistoryRequestName(null);
    }
  }, [selectedRequest]);

  const refreshAllData = () => {
    fetchWorkspaces();
    fetchCollections();
    fetchEnvironments();
  };

  const openNewEnvTab = () => {
    const id = Date.now();
    setEnvTabs((tabs) => [...tabs, { id, name: "New Environment" }]);
    setActiveEnvTabId(id);
  };

  const saveHistory = (historyItem) => {
    const updatedHistory = [historyItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("history", JSON.stringify(updatedHistory));
  };

  const handleReuseHistory = (item) => {
    setMethod(item.method);
    setUrl(item.url);
    setActiveTab("Params");

    const urlParts = item.url.split("/").filter((part) => part);
    const requestName =
      urlParts.length >= 2
        ? urlParts.slice(-2).join("/")
        : urlParts.slice(-1).join("/") || item.url;
    setHistoryRequestName(requestName);

    setSelectedCollection(null);
    setSelectedRequest(null);

    if (item.requestBody && typeof item.requestBody === "string") {
      setRawBody(item.requestBody);
      setRawSubtype(
        item.requestBody && isJson(item.requestBody) ? "JSON" : "Text"
      );
      setBodyType("raw");
    } else {
      setRawBody("");
      setBodyType("raw");
    }

    const historyTabName = requestName;
    const existingTab = tabs.find(
      (t) => t.url === item.url && t.method === item.method && t.isHistory
    );

    if (existingTab) {
      setTabs(
        tabs.map((t) => ({
          ...t,
          active: t.id === existingTab.id,
        }))
      );
    } else {
      const newTab = {
        id: Date.now(),
        method: item.method,
        name: historyTabName,
        url: item.url,
        body: item.requestBody || "",
        active: true,
        isHistory: true,
        hasUnsavedChanges: false,
      };

      setTabs([...tabs.map((t) => ({ ...t, active: false })), newTab]);
    }
  };

  // Load from tab state if exists, otherwise from DB
  const handleRequestClick = async (request) => {
    try {
      //console.log("Request clicked:", request);

      const collection = collections.find(
        (c) => c.collection_id === request.collection_id
      );
      if (collection) {
        setSelectedCollection(collection);
      }

      setSelectedRequest(request);
      setHistoryRequestName(null);

      // Check if tab already exists
      const existingTab = tabs.find((t) => t.request_id === request.request_id);

      if (existingTab) {
        // Tab exists - load from tab state (preserves edits)
        setMethod(existingTab.method);
        setUrl(existingTab.url);
        setRawBody(existingTab.body || "");

        if (existingTab.body) {
          try {
            JSON.parse(existingTab.body);
            setBodyType("raw");
            setRawSubtype("JSON");
          } catch {
            setBodyType("raw");
            setRawSubtype("Text");
          }
        }

        // Activate the tab
        setTabs(
          tabs.map((t) => ({
            ...t,
            active: t.id === existingTab.id,
          }))
        );
      } else {
        // New tab - load fresh from database
        setMethod(request.method || "GET");
        setUrl(request.url || "");

        if (request.body) {
          try {
            const parsedBody = JSON.parse(request.body);
            setRawBody(JSON.stringify(parsedBody, null, 2));
            setBodyType("raw");
            setRawSubtype("JSON");
          } catch {
            setRawBody(request.body);
            setBodyType("raw");
            setRawSubtype("Text");
          }
        } else {
          setRawBody("");
          setBodyType("raw");
        }

        if (request.body) {
          setActiveTab("Body");
        }

        const newTab = {
          id: Date.now(),
          request_id: request.request_id,
          method: request.method,
          name: request.name,
          url: request.url,
          body: request.body || "",
          savedMethod: request.method,
          savedUrl: request.url,
          savedBody: request.body || "",
          active: true,
          isHistory: false,
          hasUnsavedChanges: false,
        };

        setTabs([...tabs.map((t) => ({ ...t, active: false })), newTab]);
      }

      //console.log("Request loaded successfully");
    } catch (err) {
      console.error("Failed to load request:", err);
    }
  };
  const handleRenameCollection = async (collectionId, newName) => {
    try {
      await renameCollection(collectionId, newName);

      setCollections(
        collections.map((c) =>
          c.collection_id === collectionId ? { ...c, name: newName } : c
        )
      );

      if (selectedCollection?.collection_id === collectionId) {
        setSelectedCollection({ ...selectedCollection, name: newName });
      }

      //console.log("Collection renamed successfully");
    } catch (err) {
      console.error("Failed to rename collection:", err);
      alert("Failed to rename collection");
    }
  };

  const handleRenameRequest = async (requestId, newName) => {
    try {
      await renameRequest(requestId, newName);

      if (selectedRequest?.request_id === requestId) {
        setSelectedRequest({ ...selectedRequest, name: newName });
      }

      setTabs(
        tabs.map((tab) =>
          tab.request_id === requestId ? { ...tab, name: newName } : tab
        )
      );

      refreshAllData();

      //console.log("Request renamed successfully everywhere");
    } catch (err) {
      console.error("Failed to rename request:", err);
      alert("Failed to rename request");
    }
  };

  const handleTabRename = (tabId, newName) => {
    setTabs(
      tabs.map((tab) => (tab.id === tabId ? { ...tab, name: newName } : tab))
    );

    const tab = tabs.find((t) => t.id === tabId);
    if (tab?.request_id) {
      handleRenameRequest(tab.request_id, newName);
    }
  };

  // When a collection is deleted
  const handleDeleteCollection = (collectionId) => {
    // Clear selection if it’s the one deleted
    if (selectedCollection?.collection_id === collectionId) {
      setSelectedCollection(null);
      setSelectedRequest(null);
      setResponse(""); // Clear response panel
      setRawResponse(undefined);
      setStatusCode(undefined);
      setStatusText(undefined);
      setResponseTime(undefined);
    }

    // Remove related tabs
    setTabs((prevTabs) =>
      prevTabs.filter((tab) => tab.collection_id !== collectionId)
    );

    // Update Sidebar immediately
    setCollections((prev) =>
      prev.filter((c) => c.collection_id !== collectionId)
    );
  };

  const handleDeleteRequest = (requestId) => {
    // If the currently active request is being deleted
    if (
      selectedRequest?.request_id === requestId ||
      activeRequest?.request_id === requestId
    ) {
      setSelectedRequest(null);
      setActiveRequest(null); // <-- only clears when the deleted request is open
      setResponse("");
      setRawResponse(undefined);
      setStatusCode(undefined);
      setStatusText(undefined);
      setResponseTime(undefined);
    }

    // Remove its tab
    setTabs((prevTabs) =>
      prevTabs.filter((tab) => tab.request_id !== requestId)
    );

    // Update collections
    setCollections((prev) =>
      prev.map((col) => ({
        ...col,
        requests: col.requests
          ? col.requests.filter((r) => r.request_id !== requestId)
          : col.requests,
      }))
    );
  };

  // Save current tab state without sending
  const handleSaveRequest = async () => {
    const activeTabData = tabs.find((t) => t.active);
    if (!activeTabData?.request_id) {
      alert("This request is not saved to a collection yet.");
      return;
    }

    try {
      await updateRequest(activeTabData.request_id, {
        method: method,
        url: url,
        body: rawBody,
      });

      // Reset saved state after saving
      setTabs(
        tabs.map((t) =>
          t.active
            ? {
                ...t,
                method,
                url,
                body: rawBody,
                savedMethod: method,
                savedUrl: url,
                savedBody: rawBody,
                hasUnsavedChanges: false,
              }
            : t
        )
      );

      //console.log("Request saved successfully");
      alert("Request saved!");
    } catch (err) {
      console.error("Failed to save request:", err);
      alert("Failed to save request");
    }
  };

  // Load tab state when switching
  const handleTabClick = (tab) => {
    // Load from tab's stored state
    setMethod(tab.method);
    setUrl(tab.url || "");
    setRawBody(tab.body || "");

    if (tab.body) {
      setBodyType("raw");
      setRawSubtype(isJson(tab.body) ? "JSON" : "Text");
    } else {
      setRawBody("");
    }

    if (tab.isHistory) {
      const urlParts = tab.url.split("/").filter((part) => part);
      const requestName =
        urlParts.length >= 2
          ? urlParts.slice(-2).join("/")
          : urlParts.slice(-1).join("/") || tab.url;
      setHistoryRequestName(requestName);
      setSelectedCollection(null);
      setSelectedRequest(null);
    } else {
      setHistoryRequestName(null);
    }
  };

  function isJson(text) {
    try {
      JSON.parse(text);
      return true;
    } catch {
      return false;
    }
  }

  //  Auto-save on send + Variable Replacement
  const sendRequest = async () => {
    if (!url) {
      setResponse("Please enter a valid URL");
      setStatusCode(undefined);
      setStatusText(undefined);
      setResponseTime(undefined);
      setResponseHeaders(undefined);
      setRawResponse(undefined);
      return;
    }

    //  Replace variables in URL and body
    const processedUrl = replaceVariables(url, environmentVariables);
    const processedBody = replaceVariables(rawBody, environmentVariables);

    //console.log("Variable Replacement:");
    //console.log("Original URL:", url);
    //console.log("Processed URL:", processedUrl);
    if (rawBody) {
      //console.log("Original Body:", rawBody);
      //console.log("Processed Body:", processedBody);
    }

    let dataToSend = undefined;
    let headers = {};

    try {
      if (authInfo?.authType === "Bearer Token" && authInfo.token) {
        // Replace variables in auth token too
        const processedToken = replaceVariables(
          authInfo.token,
          environmentVariables
        );
        headers["Authorization"] = `Bearer ${processedToken}`;
      } else if (
        authInfo?.authType === "Basic Auth" &&
        authInfo.username &&
        authInfo.password
      ) {
        const encoded = btoa(`${authInfo.username}:${authInfo.password}`);
        headers["Authorization"] = `Basic ${encoded}`;
      }

      if (
        (method === "POST" || method === "PUT" || method === "PATCH") &&
        bodyType === "raw"
      ) {
        if (rawSubtype === "JSON") {
          headers["Content-Type"] = "application/json";
          try {
            dataToSend = JSON.parse(processedBody);
          } catch (err) {
            setResponse("Invalid JSON format in Body tab");
            return;
          }
        } else {
          headers["Content-Type"] = "text/plain";
          dataToSend = processedBody;
        }
      }

      const startedAt = performance.now();
      const axiosResponse = await axios({
        url: processedUrl,
        method: method.toLowerCase(),
        headers,
        data: dataToSend,
        validateStatus: () => true,
      });
      const endedAt = performance.now();
      const duration = Math.round(endedAt - startedAt);

      setStatusCode(axiosResponse.status);
      setStatusText(axiosResponse.statusText);
      setResponseTime(duration);
      setResponseHeaders(axiosResponse.headers || {});

      let rawData = axiosResponse.data;
      let prettyData;

      if (typeof rawData === "object") {
        prettyData = JSON.stringify(rawData, null, 2);
      } else {
        prettyData = rawData?.toString() || "";
      }

      setResponse(prettyData);
      setRawResponse(
        typeof rawData === "object" ? JSON.stringify(rawData) : rawData
      );

      saveHistory({
        id: Date.now(),
        request_id: activeRequest?.request_id || null,
        user_id: user?.user_id,
        method,
        url,
        requestBody: bodyType === "raw" ? rawBody : "",
        statusCode: axiosResponse.status,
        responseBody: prettyData,
        responseHeaders: axiosResponse.headers,
        duration_ms: duration,
        timestamp: Date.now(),
      });

      //Auto-save after successful send
      const activeTabData = tabs.find((t) => t.active);
      if (activeTabData?.request_id) {
        try {
          await updateRequest(activeTabData.request_id, {
            method: method,
            url: url,
            body: rawBody,
          });

          // Reset saved state after auto-save
          setTabs(
            tabs.map((t) =>
              t.active
                ? {
                    ...t,
                    method,
                    url,
                    body: rawBody,
                    savedMethod: method,
                    savedUrl: url,
                    savedBody: rawBody,
                    hasUnsavedChanges: false,
                  }
                : t
            )
          );

          //console.log("Request auto-saved after send");
        } catch (saveErr) {
          console.error("Failed to auto-save:", saveErr);
        }
      }

      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        const userId = storedUser?.user_id || user?.user_id;

        if (!userId) {
          console.error("Cannot save history: user_id missing");
          return;
        }

        const requestUrl = url;

        if (!requestUrl) {
          console.error("Cannot save history: url missing");
          return;
        }

        await axios.post("http://localhost:3000/api/history", {
          request_id: selectedRequest?.request_id || null,
          user_id: userId,
          url,
          method,
          request_body: bodyType === "raw" ? rawBody : "",
          response_status: axiosResponse.status,
          response_body: JSON.stringify(axiosResponse.data),
          duration_ms: Math.round(endedAt - startedAt),
        });

        //console.log("Request history saved to database");
      } catch (dbErr) {
        console.error(
          "Failed to save history to DB:",
          dbErr.response?.data || dbErr.message
        );
      }
    } catch (err) {
      setStatusCode(undefined);
      setStatusText(undefined);
      setResponseTime(undefined);
      setResponse(`Error: ${err.message}`);
      setResponseHeaders(undefined);
      setRawResponse(undefined);
    }
  };

  //  Handler for opening environment editor
  const handleEnvironmentClick = (env) => {
    const id = Date.now();
    setEnvTabs([...envTabs, { id, environment: env }]);
    setActiveEnvTabId(id);
  };

  let collectionName;

  if (historyRequestName) {
    collectionName = "History";
  } else if (selectedCollection) {
    collectionName = selectedCollection.name;
  } else {
    collectionName = "My API Collection";
  }

  let requestName;
  if (historyRequestName) {
    requestName = historyRequestName;
  } else if (selectedRequest) {
    requestName = selectedRequest.name;
  } else {
    requestName = "";
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      <TopNav
        workspaces={workspaces}
        selectedWorkspace={selectedWorkspace}
        setSelectedWorkspace={setSelectedWorkspace}
        environments={environments}
        selectedEnvironment={selectedEnvironment}
        setSelectedEnvironment={setSelectedEnvironment}
        onReuseHistory={handleReuseHistory}
      />

      <div className="flex flex-1 h-[80vh]">
        <Sidebar
          workspaces={workspaces}
          selectedWorkspace={selectedWorkspace}
          setSelectedWorkspace={setSelectedWorkspace}
          collections={collections}
          environments={environments}
          openNewEnvTab={openNewEnvTab}
          onWorkspaceCreated={refreshAllData}
          setSelectedCollection={setSelectedCollection}
          setSelectedRequest={setSelectedRequest}
          history={history}
          onReuseHistory={handleReuseHistory}
          onReuse={setActiveRequest}
          onRequestClick={handleRequestClick}
          onRequestRenamed={handleRenameRequest}
          onEnvironmentClick={handleEnvironmentClick}
          onDeleteCollection={handleDeleteCollection}
          onDeleteRequest={handleDeleteRequest}
          onRequestDeleted={handleDeleteRequest}
          onCollectionDeleted={handleDeleteCollection}
        />

        <main className="relative flex-1 overflow-hidden px-4 bg-white flex flex-col">
          <RequestTabs
            tabs={tabs}
            setTabs={setTabs}
            onTabClick={handleTabClick}
            onTabRenamed={handleTabRename}
            onSave={handleSaveRequest}
          />

          {/* Environment Tabs */}
          {envTabs.length > 0 && (
            <div className="flex border-b mt-4 bg-white z-10">
              {envTabs
                .filter((tab) => tab && tab.name && tab.id)
                .map((tab) => (
                  <button
                    key={tab.id}
                    className={`px-3 py-2 font-medium border-b-2 ${
                      activeEnvTabId === tab.id
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-600"
                    }`}
                    onClick={() => setActiveEnvTabId(tab.id)}
                  >
                    {tab.name}
                  </button>
                ))}
            </div>
          )}

          {/* If environment tab is active → show only EnvironmentEditor */}
          {activeEnvTabId ? (
            <div className="mt-2 flex-1 flex flex-col overflow-hidden">
              <EnvironmentEditor
                environmentId={
                  envTabs.find((t) => t.id === activeEnvTabId)?.environment
                    ?.environment_id
                }
                initialName={
                  envTabs.find((t) => t.id === activeEnvTabId)?.environment
                    ?.name ||
                  envTabs.find((t) => t.id === activeEnvTabId)?.name ||
                  "New Environment"
                }
                workspaceId={selectedWorkspace?.workspace_id}
                userId={user?.user_id}
                onClose={() => {
                  setEnvTabs(envTabs.filter((t) => t.id !== activeEnvTabId));
                  setActiveEnvTabId(null);
                }}
                onSaved={() => {
                  refreshAllData();
                  setEnvTabs(envTabs.filter((t) => t.id !== activeEnvTabId));
                  setActiveEnvTabId(null);
                }}
              />
            </div>
          ) : (
            <>
              {/* Only show these when environment tab is NOT active */}
              <div className="mb-2" />

              <BreadcrumbNav
                collectionName={collectionName}
                requestName={requestName}
                selectedCollection={selectedCollection}
                selectedRequest={selectedRequest}
                onRenameCollection={handleRenameCollection}
                onRenameRequest={handleRenameRequest}
              />

              <div className="flex items-start mb-2 mt-2 gap-4">
                <div className="flex items-center flex-grow border border-gray-400 rounded">
                  <div className="relative border-r border-gray-300 focus-within:ring-2 focus-within:ring-blue-400 focus-within:border-blue-400 rounded-l">
                    <select
                      className="appearance-none px-3 py-2 pr-8  text-green-600 font-bold bg-white rounded-l outline-none"
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                    >
                      <option>GET</option>
                      <option>POST</option>
                      <option>PUT</option>
                      <option>PATCH</option>
                      <option>DELETE</option>
                    </select>

                    {/* Custom dropdown arrow */}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600"
                    >
                      <path d="M4.47 6.47a.75.75 0 0 1 1.06 0L8 8.94l2.47-2.47a.75.75 0 1 1 1.06 1.06L8.53 10.53a.75.75 0 0 1-1.06 0L4.47 7.53a.75.75 0 0 1 0-1.06z" />
                    </svg>
                  </div>

                  <input
                    className="px-3 ml-[2px] py-2 flex-grow text-gray-700 outline-none bg-transparent rounded-r focus:ring-2 focus:ring-blue-400"
                    placeholder="http://localhost:3000/api/users"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>

                <button
                  onClick={sendRequest}
                  className="px-5 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700"
                >
                  Send
                </button>
              </div>

              <div className="flex gap-4 mb-2 border-b">
                {tabList.map((tab) => (
                  <button
                    key={tab}
                    className={`px-3 py-2 text-sm font-medium ${
                      activeTab === tab
                        ? "border-b-2 border-blue-600 text-blue-600"
                        : "text-gray-600 hover:text-blue-600"
                    }`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="rounded bg-white flex-1 overflow-auto mb-6">
                {activeTab === "Params" && <ParamsTab />}
                {activeTab === "Authorization" && (
                  <AuthorizationTab onAuthChange={setAuthInfo} />
                )}
                {activeTab === "Headers" && <HeadersTab />}
                {activeTab === "Body" && (
                  <BodyTab
                    type={bodyType}
                    setType={setBodyType}
                    rawSubtype={rawSubtype}
                    setRawSubtype={setRawSubtype}
                    rawBody={rawBody}
                    setRawBody={setRawBody}
                    rows={rows}
                    setRows={setRows}
                    file={file}
                    setFile={setFile}
                  />
                )}
                {activeTab === "Settings" && <SettingsTab />}
              </div>

              <ResponsePanel
                statusCode={statusCode}
                statusText={statusText}
                responseTime={responseTime}
                responseHeaders={responseHeaders}
                rawResponse={rawResponse}
              >
                <pre className="text-sm text-gray-700 p-4 whitespace-pre-wrap">
                  {response || "Click Send to get a response"}
                </pre>
              </ResponsePanel>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Workspace;

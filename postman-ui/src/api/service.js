import axios from "axios";

const API_BASE = "http://localhost:3000/api";

/** ---------------------- WORKSPACES ---------------------- **/
export const getUserWorkspaces = async (userId) => {
  const res = await axios.get(`${API_BASE}/workspaces/user/${userId}`);
  return res.data;
};

export const createWorkspace = async (data) => {
  const res = await axios.post(`${API_BASE}/workspaces`, data);
  return res.data;
};

/** ---------------------- COLLECTIONS ---------------------- **/
export const getCollectionsByWorkspace = async (workspaceId) => {
  const res = await axios.get(`${API_BASE}/collections/workspace/${workspaceId}`);
  return res.data;
};

export const createCollection = async (data) => {
  const res = await axios.post(`${API_BASE}/collections`, data);
  return res.data;
};

export const renameCollection = async (collectionId, newName) => {
  const res = await axios.patch(`${API_BASE}/collections/${collectionId}`, { name: newName });
  return res.data;
};

export const deleteCollection = async (collectionId) => {
  const res = await axios.delete(`${API_BASE}/collections/${collectionId}`);
  return res.data;
};

/** ---------------------- REQUESTS ---------------------- **/
export const getRequestsByCollection = async (collectionId) => {
  const res = await axios.get(`${API_BASE}/requests/collection/${collectionId}`);
  return res.data;
};

//  Get single request by ID
export const getRequestById = async (requestId) => {
  const res = await axios.get(`${API_BASE}/requests/${requestId}`);
  return res.data;
};

export const createRequest = async (data) => {
  const res = await axios.post(`${API_BASE}/requests`, data);
  return res.data;
};

export const renameRequest = async (requestId, newName) => {
  const res = await axios.patch(`${API_BASE}/requests/${requestId}`, { name: newName });
  return res.data;
};

// Update complete request (method, url, body, headers)
export const updateRequest = async (requestId, data) => {
  const res = await axios.patch(`${API_BASE}/requests/${requestId}`, data);
  return res.data;
};


export const deleteRequest = async (requestId) => {
  const res = await axios.delete(`${API_BASE}/requests/${requestId}`);
  return res.data;
};

/** ---------------------- ENVIRONMENTS ---------------------- **/
export const getEnvironmentsByWorkspace = async (workspaceId) => {
  const res = await axios.get(`${API_BASE}/environments/workspace/${workspaceId}`);
  return res.data;
};

export const createEnvironment = async (data) => {
  const res = await axios.post(`${API_BASE}/environments`, data);
  return res.data;
};

export const renameEnvironment = async (environmentId, newName) => {
  const res = await axios.patch(`${API_BASE}/environments/${environmentId}`, { name: newName });
  return res.data;
};

export const deleteEnvironment = async (environmentId) => {
  const res = await axios.delete(`${API_BASE}/environments/${environmentId}`);
  return res.data;
};

/** ---------------------- HISTORY ---------------------- **/
export const getHistoryByUser = async (userId) => {
  const res = await axios.get(`${API_BASE}/history/${userId}`);
  return res.data;
};

export const addHistoryEntry = async (data) => {
  const res = await axios.post(`${API_BASE}/history`, data);
  return res.data;
};

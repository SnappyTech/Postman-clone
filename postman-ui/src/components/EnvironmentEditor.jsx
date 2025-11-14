import { useState, useEffect } from "react";
import axios from "axios";

export default function EnvironmentEditor({ 
  initialName = "New Environment",
  environmentId = null,
  workspaceId,
  userId,
  onClose,
  onSaved
}) {
  const [envName, setEnvName] = useState(initialName);
  const [variables, setVariables] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Reset name & variables when environment changes
  useEffect(() => {
    setEnvName(initialName || "New Environment");
    setVariables([]);

    if (environmentId) {
      fetchVariables();
    }
  }, [environmentId, initialName]);

  const fetchVariables = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/environments/${environmentId}/variables`
      );
      setVariables(res.data.map(v => ({ key: v.key, value: v.value })));
    } catch (err) {
      console.error("Failed to load variables:", err);
    }
  };

  const handleChange = (idx, field, value) => {
    setVariables(vars =>
      vars.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleAddVariable = () => {
    setVariables(vars => [...vars, { key: "", value: "" }]);
  };

  const handleRemoveVariable = idx => {
    setVariables(vars => vars.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!envName.trim()) {
      alert("Environment name is required");
      return;
    }

    setLoading(true);
    try {
      let envId = environmentId;

      // Create or update environment
      if (!envId) {
        // Create new environment
        const envRes = await axios.post("http://localhost:3000/api/environments", {
          name: envName,
          workspace_id: workspaceId,
          created_by: userId
        });
        envId = envRes.data.environment_id;
      } else {
        // Update existing environment name
        await axios.patch(`http://localhost:3000/api/environments/${envId}`, {
          name: envName
        });
      }

      // Delete existing variables
      await axios.delete(`http://localhost:3000/api/environments/${envId}/variables`);

      // Save new variables
      const validVariables = variables.filter(v => v.key.trim());
      for (const variable of validVariables) {
        await axios.post(`http://localhost:3000/api/environments/${envId}/variables`, {
          key: variable.key,
          value: variable.value
        });
      }

      alert("Environment saved successfully!");
      if (onSaved) onSaved();
      if (onClose) onClose();
    } catch (err) {
      console.error("Failed to save environment:", err);
      alert("Failed to save environment: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white h-full flex flex-col">
      {/* Top bar */}
      <div className="border-b py-2 px-4 flex items-center justify-between">
        <input
          value={envName}
          onChange={e => setEnvName(e.target.value)}
          className="text-lg font-semibold w-60 px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Environment name"
        />
        <div className="flex gap-2">
          {onClose && (
            <button
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
          )}
          <button
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm disabled:opacity-50"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Variables Table */}
      <div className="flex-1 overflow-auto px-4 py-4">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left px-3 py-2 font-medium border text-sm">Variable</th>
              <th className="text-left px-3 py-2 font-medium border text-sm">Initial Value</th>
              <th className="w-12 border"></th>
            </tr>
          </thead>
          <tbody>
            {variables.map((item, idx) => (
              <tr key={idx} className="border-b">
                <td className="px-3 py-2 border">
                  <input
                    type="text"
                    value={item.key}
                    onChange={e => handleChange(idx, "key", e.target.value)}
                    className="w-full px-2 py-1 rounded border text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                    placeholder="variableName"
                  />
                </td>
                <td className="px-3 py-2 border">
                  <input
                    type="text"
                    value={item.value}
                    onChange={e => handleChange(idx, "value", e.target.value)}
                    className="w-full px-2 py-1 rounded border text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                    placeholder="value"
                  />
                </td>
                <td className="px-2 py-2 border text-center">
                  <button
                    className="px-2 text-red-500 hover:text-red-700 text-xl"
                    onClick={() => handleRemoveVariable(idx)}
                    title="Remove variable"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          className="mt-3 text-xs px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 font-medium"
          onClick={handleAddVariable}
        >
          + Add Variable
        </button>
      </div>
    </div>
  );
}

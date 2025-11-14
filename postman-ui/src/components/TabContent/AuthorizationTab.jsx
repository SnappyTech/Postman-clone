import { useState, useEffect } from "react";

const AUTH_TYPES = [
  "Inherit auth from parent",
  "No Auth",
  "Basic Auth",
  "Bearer Token",
  "JWT Bearer",
];

export default function AuthorizationTab({ onAuthChange }) {
  const [authType, setAuthType] = useState(AUTH_TYPES[0]);
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Whenever auth info changes, send to parent
  useEffect(() => {
    if (!onAuthChange) return;
    onAuthChange({ authType, token, username, password });
  }, [authType, token, username, password, onAuthChange]);

  return (
    <div className="flex">
      {/* Left: Auth Type and message */}
      <div className="w-2/5 pr-8">
        <div className="mb-3 mt-1 text-[15px] font-semibold">Auth Type</div>
        <select
          className="border border-blue-300 rounded w-full p-2 text-[15px] mb-2 focus:ring-2 focus:ring-blue-300 focus:outline-none"
          value={authType}
          onChange={e => setAuthType(e.target.value)}
        >
          {AUTH_TYPES.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        {(authType === "No Auth" || authType === "Inherit auth from parent") && (
          <div className="mt-4 text-gray-600 text-[15px]">
            The authorization header will be automatically generated when you send the request.
            <span> Learn more about </span>
            <a className="text-blue-500 underline" href="#" tabIndex={-1}>authorization</a>.
          </div>
        )}
      </div>

      {/* Right: Auth detail */}
      <div className="w-3/5 flex flex-col items-center justify-center">
        {(authType === "No Auth" || authType === "Inherit auth from parent") && (
          <div className="flex flex-col items-center mt-3">
            <div className="w-14 h-14 bg-gray-100 text-4xl rounded-full flex items-center justify-center mb-2">–</div>
            <div className="font-semibold text-gray-700 mb-1 text-base">No Auth</div>
            <div className="text-gray-500 text-sm text-center">
              This request does not use any authorization.
            </div>
          </div>
        )}

        {authType === "Basic Auth" && (
          <div className="w-80 flex flex-col gap-3">
            <input
              className="border bg-gray-50 rounded px-3 py-2"
              placeholder="Username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
            <input
              className="border bg-gray-50 rounded px-3 py-2"
              placeholder="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
        )}

        {authType === "Bearer Token" && (
          <div className="w-80 flex flex-col gap-3">
            <input
              className="border bg-gray-50 rounded px-3 py-2"
              placeholder="Token"
              type="text"
              value={token}
              onChange={e => setToken(e.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

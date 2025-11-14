import { useState } from "react";

const defaultSettings = {
  sslVerification: false,
  followRedirects: true,
  followOriginalMethod: false,
  followAuthHeader: false,
  removeReferer: false,
  strictParser: false,
  encodeUrl: true,
  disableCookieJar: false,
  useServerCipher: false,
  maxRedirects: 10,
  tlsDisabled: "",
  cipherSuites: ""
};

export default function SettingsTab() {
  const [httpVersion, setHttpVersion] = useState("HTTP/1.x");
  const [settings, setSettings] = useState(defaultSettings);

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative h-full">
      {/* Settings content scrolls independently with max height */}
      <div className="max-h-[420px] overflow-y-auto pr-2">
        <div className="mb-5 sticky top-0 bg-white z-10 pb-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-[15px]">HTTP version</span>
            <span className="ml-2 inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs font-bold text-purple-700 border border-gray-200">
              NEW
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-gray-500 text-sm">Select the HTTP version to use for sending the request.</span>
            <select
              className="ml-auto border px-3 py-1 rounded text-sm"
              value={httpVersion}
              onChange={e => setHttpVersion(e.target.value)}
            >
              <option>HTTP/1.x</option>
              <option>HTTP/2</option>
            </select>
          </div>
        </div>
        {/* Settings List */}
        <div className="flex flex-col gap-4 py-2">
          <SettingRow
            title="Enable SSL certificate verification"
            description="Verify SSL certificates when sending a request. Verification failures will result in the request being aborted."
            value={settings.sslVerification}
            onChange={() => handleToggle("sslVerification")}
          />
          <SettingRow
            title="Automatically follow redirects"
            description="Follow HTTP 3xx responses as redirects."
            value={settings.followRedirects}
            onChange={() => handleToggle("followRedirects")}
          />
          <SettingRow
            title="Follow original HTTP Method"
            description="Redirect with the original HTTP method instead of the default behavior of redirecting with GET."
            value={settings.followOriginalMethod}
            onChange={() => handleToggle("followOriginalMethod")}
          />
          <SettingRow
            title="Follow Authorization header"
            description="Retain authorization header when a redirect happens to a different hostname."
            value={settings.followAuthHeader}
            onChange={() => handleToggle("followAuthHeader")}
          />
          <SettingRow
            title="Remove referer header on redirect"
            description="Remove the referer header when a redirect happens."
            value={settings.removeReferer}
            onChange={() => handleToggle("removeReferer")}
          />
          <SettingRow
            title="Enable strict HTTP parser"
            description="Restrict responses with invalid HTTP headers."
            value={settings.strictParser}
            onChange={() => handleToggle("strictParser")}
          />
          <SettingRow
            title="Encode URL automatically"
            description="Encode the URL's path, query parameters, and authentication fields."
            value={settings.encodeUrl}
            onChange={() => handleToggle("encodeUrl")}
          />
          <SettingRow
            title="Disable cookie jar"
            description="Prevent cookies used in this request from being stored in the cookie jar. Existing cookies in the cookie jar will not be added as headers for this request."
            value={settings.disableCookieJar}
            onChange={() => handleToggle("disableCookieJar")}
          />
          <SettingRow
            title="Use server cipher suite during handshake"
            description="Use the server's cipher suite order instead of the client's during handshake."
            value={settings.useServerCipher}
            onChange={() => handleToggle("useServerCipher")}
          />
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[15px]">Maximum number of redirects</span>
            <span className="text-gray-500 text-sm mb-2">Set a cap on the maximum number of redirects to follow.</span>
            <input
              type="number"
              min={0}
              max={999}
              className="border px-2 py-1 rounded w-24 ml-auto"
              value={settings.maxRedirects}
              onChange={e => setSettings(prev => ({ ...prev, maxRedirects: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[15px]">TLS/SSL protocols disabled during handshake</span>
            <span className="text-gray-500 text-sm mb-2">Specify the SSL and TLS protocol versions to be disabled during handshake. All other protocols will be enabled.</span>
            <input
              className="border px-2 py-1 rounded w-full"
              value={settings.tlsDisabled}
              placeholder="Enter protocols to disable"
              onChange={e => setSettings(prev => ({ ...prev, tlsDisabled: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[15px]">Cipher suite selection</span>
            <span className="text-gray-500 text-sm mb-2">Order of cipher suites that the SSL server profile uses to establish a secure connection.</span>
            <input
              className="border px-2 py-1 rounded w-full"
              value={settings.cipherSuites}
              placeholder="Enter cipher suites"
              onChange={e => setSettings(prev => ({ ...prev, cipherSuites: e.target.value }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingRow({ title, description, value, onChange }) {
  return (
    <div className="flex items-center w-full">
      <div className="flex flex-col flex-1">
        <span className="font-semibold text-[15px]">{title}</span>
        <span className="text-gray-500 text-sm">{description}</span>
      </div>
      <label className="ml-8 flex items-center cursor-pointer relative">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={value}
          onChange={onChange}
        />
        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-blue-600 transition-all duration-200 relative" />
        <span className="ml-3 text-sm text-gray-400 font-medium">{value ? "ON" : "OFF"}</span>
        <span className={`absolute w-4 h-4 bg-white border rounded-full transition transform duration-300 top-0.5 left-1 ${value ? "translate-x-4 border-blue-600" : "translate-x-0 border-gray-400"}`} />
      </label>
    </div>
  );
}


// SaaS SUPPORT DIAGNOSTICS TOOLKIT v2.0

// 1. Navigation
function showTool(id, button) {
  document.querySelectorAll(".tool").forEach(tool => {
    tool.classList.remove("active");
  });

  document.querySelectorAll(".nav").forEach(nav => {
    nav.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
  button.classList.add("active");
}

// Safe display of user-provided text
function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// 2. HTTP Status Analyzer
const statusDatabase = {
  200: ["OK - Success", "The request completed successfully.", "No action required. Verify the returned data."],
  201: ["Created", "A resource was successfully created.", "Verify the new resource."],
  204: ["No Content", "The request succeeded without a response body.", "Check whether an empty response is expected."],
  301: ["Moved Permanently", "The resource has moved to another URL.", "Check redirects and endpoint configuration."],
  400: ["Bad Request", "The server rejected the request due to invalid input.", "Inspect parameters, payload and JSON structure."],
  401: ["Unauthorized", "Valid authentication credentials are missing or invalid.", "Check API token, login session and authentication headers."],
  403: ["Forbidden", "The user does not have permission to access this resource.", "Check account permissions, roles and API scopes."],
  404: ["Not Found", "The requested resource or endpoint could not be found.", "Verify the endpoint URL and resource ID."],
  408: ["Request Timeout", "The request took too long.", "Investigate network connectivity and request latency."],
  409: ["Conflict", "The request conflicts with the current resource state.", "Check duplicate operations and conflicting updates."],
  422: ["Unprocessable Content", "The server could not process the submitted data.", "Validate field values and business rules."],
  429: ["Too Many Requests", "The client exceeded the allowed request rate.", "Check rate limits and Retry-After headers."],
  500: ["Internal Server Error", "The server encountered an unexpected condition.", "Investigate server logs and recent changes."],
  502: ["Bad Gateway", "A gateway received an invalid upstream response.", "Investigate upstream services and connectivity."],
  503: ["Service Unavailable", "The service is temporarily unavailable.", "Check maintenance, service health and capacity."],
  504: ["Gateway Timeout", "An upstream server did not respond in time.", "Investigate upstream response times and network delays."]
};

function analyzeStatus() {
  const code = Number(document.getElementById("statusCode").value);
  const output = document.getElementById("statusResult");

  if (!Number.isInteger(code) || code < 100 || code > 599) {
    output.textContent = "Enter a valid HTTP status code between 100 and 599.";
    return;
  }

  const item = statusDatabase[code];

  if (item) {
    output.innerHTML = `
      <h3>${code} - ${safe(item[0])}</h3>
      <p><strong>Explanation:</strong> ${safe(item[1])}</p>
      <p><strong>Recommended action:</strong> ${safe(item[2])}</p>
    `;
  } else {
    const category = Math.floor(code / 100);
    const descriptions = {
      1: "Informational response.",
      2: "Successful response.",
      3: "Redirection response.",
      4: "Client error.",
      5: "Server error."
    };

    output.innerHTML = `
      <h3>HTTP ${code}</h3>
      <p>${descriptions[category]}</p>
      <p>Check the API documentation, response body and application logs for the exact meaning.</p>
    `;
  }
}

// 3. API Response Analyzer
function analyzeAPI() {
  const raw = document.getElementById("apiInput").value.trim();
  const output = document.getElementById("apiResult");

  if (!raw) {
    output.textContent = "Paste an API response first.";
    return;
  }

  try {
    const data = JSON.parse(raw);
    const keys = data && typeof data === "object"
      ? Object.keys(data)
      : [];

    output.innerHTML = `
      <h3>Response Analysis</h3>
      <p><strong>Format:</strong> Valid JSON</p>
      <p><strong>Data type:</strong> ${safe(Array.isArray(data) ? "Array" : typeof data)}</p>
      <p><strong>Top-level fields:</strong> ${keys.length}</p>
      <p><strong>Fields:</strong> ${safe(keys.join(", ") || "No object fields")}</p>
      <pre>${safe(JSON.stringify(data, null, 2))}</pre>
    `;
  } catch (error) {
    output.innerHTML = `
      <h3>Non-JSON Response</h3>
      <p>The response is not valid JSON.</p>
      <p>Check whether the server returned plain text, HTML or an error page.</p>
      <pre>${safe(raw.slice(0, 3000))}</pre>
    `;
  }
}

// 4. JSON Inspector
function inspectJSON() {
  const raw = document.getElementById("jsonInput").value.trim();
  const output = document.getElementById("jsonResult");

  if (!raw) {
    output.textContent = "Enter JSON data first.";
    return;
  }

  try {
    const data = JSON.parse(raw);

    output.innerHTML = `
      <h3>Valid JSON ✓</h3>
      <p>Your JSON syntax is correct.</p>
      <pre>${safe(JSON.stringify(data, null, 2))}</pre>
    `;
  } catch (error) {
    output.innerHTML = `
      <h3>Invalid JSON ✗</h3>
      <p>${safe(error.message)}</p>
      <p>Check commas, quotation marks, brackets and property names.</p>
    `;
  }
}

// 5. Application Log Analyzer
function analyzeLogs() {
  const raw = document.getElementById("logInput").value;
  const output = document.getElementById("logResult");

  if (!raw.trim()) {
    output.textContent = "Paste application logs first.";
    return;
  }

  const lines = raw.split(/\r?\n/);
  const errors = lines.filter(line => /\b(error|exception|fatal|failed)\b/i.test(line));
  const warnings = lines.filter(line => /\b(warn|warning)\b/i.test(line));
  const info = lines.filter(line => /\b(info|debug)\b/i.test(line));

  output.innerHTML = `
    <h3>Log Analysis Report</h3>
    <p>Total lines: ${lines.length}</p>
    <p>🔴 Errors: ${errors.length}</p>
    <p>🟠 Warnings: ${warnings.length}</p>
    <p>🔵 Info/Debug: ${info.length}</p>
    <h3>Error Details</h3>
    <pre>${safe(errors.join("\n") || "No errors detected.")}</pre>
    <h3>Warning Details</h3>
    <pre>${safe(warnings.join("\n") || "No warnings detected.")}</pre>
    <p>Review timestamps and surrounding log lines to establish the root cause.</p>
  `;
}

// 6. Troubleshooting Assistant
function troubleshoot() {
  const issue = document.getElementById("issue").value;
  const output = document.getElementById("troubleResult");

  const steps = {
    login: [
      "Confirm the affected user and reproduce the login issue.",
      "Check username and authentication method.",
      "Inspect browser console for JavaScript errors.",
      "Check network requests for HTTP 401 or 403.",
      "Verify account status, SSO and permissions."
    ],
    slow: [
      "Identify which page or action is slow.",
      "Check browser Network tab for long-running requests.",
      "Compare response times across different users.",
      "Inspect application logs and server errors.",
      "Check service health and recent deployments."
    ],
    sync: [
      "Identify the source and destination applications.",
      "Check integration connection and authentication.",
      "Inspect API response codes.",
      "Check webhook delivery and application logs.",
      "Verify field mapping and synchronization rules."
    ],
    permission: [
      "Identify the affected user and resource.",
      "Check user role and account permissions.",
      "Inspect HTTP 403 responses.",
      "Verify workspace and resource-level access.",
      "Compare permissions with an unaffected user."
    ],
    api: [
      "Confirm the API endpoint and HTTP method.",
      "Validate authentication headers and tokens.",
      "Inspect request parameters and JSON payload.",
      "Check HTTP status code and response body.",
      "Review API rate limits and application logs."
    ]
  };

  output.innerHTML = `
    <h3>Investigation Checklist</h3>
    <ol>${steps[issue].map(step => `<li>${safe(step)}</li>`).join("")}</ol>
    <p><strong>Remember:</strong> Reproduce, collect evidence, isolate the cause, test and document the resolution.</p>
  `;
}

// 7. API Request Tester
async function sendRequest() {
  const method = document.getElementById("method").value;
  const url = document.getElementById("apiUrl").value.trim();
  const body = document.getElementById("requestBody").value.trim();
  const output = document.getElementById("testResult");

  if (!url) {
    output.textContent = "Enter an API URL first.";
    return;
  }

  let parsedBody;

  if (["POST", "PUT"].includes(method) && body) {
    try {
      parsedBody = JSON.parse(body);
    } catch (error) {
      output.textContent = "Invalid JSON request body: " + error.message;
      return;
    }
  }

  output.textContent = "Sending request...";

  try {
    const response = await fetch(url, {
      method: method,
      headers: parsedBody ? {"Content-Type": "application/json"} : {},
      body: parsedBody ? JSON.stringify(parsedBody) : undefined
    });

    const responseText = await response.text();

    output.innerHTML = `
      <h3>Request Completed</h3>
      <p><strong>HTTP Status:</strong> ${response.status}</p>
      <p><strong>Status Text:</strong> ${safe(response.statusText)}</p>
      <p><strong>Successful:</strong> ${response.ok ? "Yes" : "No"}</p>
      <h3>Response Headers</h3>
      <pre>${safe([...response.headers.entries()].map(([k,v]) => k + ": " + v).join("\n"))}</pre>
      <h3>Response Body</h3>
      <pre>${safe(responseText.slice(0, 10000) || "Empty response body")}</pre>
    `;
  } catch (error) {
    output.innerHTML = `
      <h3>Request Failed</h3>
      <p>${safe(error.message)}</p>
      <p>Possible causes: CORS restrictions, DNS problems, network failure or an unreachable endpoint.</p>
      <p>Browser fetch errors do not always reveal the actual server-side cause.</p>
    `;
  }
}


// Cloud & AI Support Engineering Lab
// Independent Technical Support Diagnostics Toolkit
// Version 4.0

// HELPER: Safely display user-provided text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// 1. SIDEBAR NAVIGATION
function showTool(toolId, button) {
    document.querySelectorAll(".tool").forEach(tool => {
        tool.classList.remove("active");
    });

    document.querySelectorAll(".nav").forEach(nav => {
        nav.classList.remove("active");
    });

    const selectedTool = document.getElementById(toolId);

    if (selectedTool) {
        selectedTool.classList.add("active");
    }

    if (button) {
        button.classList.add("active");
    }
}

// 2. HTTP STATUS CODE ANALYZER
function analyzeStatus() {
    const code = Number(document.getElementById("statusCode").value);
    const result = document.getElementById("statusResult");

    if (!Number.isInteger(code) || code < 100 || code > 599) {
        result.textContent = "Please enter a valid HTTP status code (100-599).";
        return;
    }

    const diagnostics = {
        200: ["OK - Request Successful", "The server successfully processed the request.", "No troubleshooting required."],
        201: ["Created", "A new resource was successfully created.", "Verify that the resource was created correctly."],
        400: ["Bad Request", "The server could not process invalid input.", "Check request parameters, JSON structure and required fields."],
        401: ["Unauthorized", "Authentication credentials are missing or invalid.", "Verify API tokens, authentication methods and authorization headers."],
        403: ["Forbidden", "The server understood the request but refused access.", "Check user permissions, account access and API scopes."],
        404: ["Not Found", "The requested resource or endpoint could not be found.", "Verify the API endpoint, resource ID and URL."],
        408: ["Request Timeout", "The request took too long.", "Check network connectivity and request latency."],
        409: ["Conflict", "The request conflicts with the current resource state.", "Check for duplicate operations or conflicting updates."],
        422: ["Unprocessable Content", "The server understood the request but could not process its content.", "Validate the submitted data and required fields."],
        429: ["Too Many Requests", "The client exceeded the allowed request rate.", "Check rate limits and Retry-After headers."],
        500: ["Internal Server Error", "The server encountered an unexpected condition.", "Investigate server logs and error traces."],
        502: ["Bad Gateway", "A gateway received an invalid response from an upstream server.", "Investigate upstream services and gateway logs."],
        503: ["Service Unavailable", "The server is temporarily unable to handle the request.", "Check service availability and maintenance status."],
        504: ["Gateway Timeout", "A gateway did not receive a timely response from an upstream server.", "Investigate upstream response times and network connectivity."]
    };

    const diagnostic = diagnostics[code];

    if (diagnostic) {
        result.innerHTML = `
            <h3>${code} - ${escapeHTML(diagnostic[0])}</h3>
            <p><strong>Explanation:</strong></p>
            <p>${escapeHTML(diagnostic[1])}</p>
            <p><strong>Recommended Troubleshooting:</strong></p>
            <p>${escapeHTML(diagnostic[2])}</p>
        `;
    } else {
        result.innerHTML = `
            <h3>HTTP Status Code: ${code}</h3>
            <p>No specific diagnostic entry is available.</p>
            <p>Investigate the response body and application logs.</p>
        `;
    }
}

// 3. API RESPONSE ANALYZER
function analyzeAPI() {
    const input = document.getElementById("apiInput").value;
    const result = document.getElementById("apiResult");

    try {
        const data = JSON.parse(input);

        const type = Array.isArray(data)
            ? "Array"
            : data === null
                ? "Null"
                : typeof data;

        const fields = data !== null && typeof data === "object"
            ? Object.keys(data).length
            : 0;

        result.innerHTML = `
            <h3>API Response Successfully Parsed</h3>
            <p><strong>Response Type:</strong> ${type}</p>
            <p><strong>Fields:</strong> ${fields}</p>
            <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Invalid API Response</h3>
            <p>${escapeHTML(error.message)}</p>
            <p>Check the JSON structure and syntax.</p>
        `;
    }
}

// 4. JSON INSPECTOR
function inspectJSON() {
    const input = document.getElementById("jsonInput").value;
    const result = document.getElementById("jsonResult");

    try {
        const data = JSON.parse(input);

        result.innerHTML = `
            <h3>Valid JSON</h3>
            <p>Your JSON structure is valid.</p>
            <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Invalid JSON</h3>
            <p>${escapeHTML(error.message)}</p>
            <p>Check commas, quotation marks and brackets.</p>
        `;
    }
}

// 5. ADVANCED APPLICATION LOG ANALYZER
function analyzeLogs() {
    const logs = document.getElementById("logInput").value;
    const result = document.getElementById("logResult");

    if (!logs.trim()) {
        result.textContent = "Please paste application logs first.";
        return;
    }

    // Remove blank lines before counting
    const lines = logs.split(/\r?\n/).filter(line => line.trim() !== "");

    // Classify by explicit log severity
    const errors = lines.filter(line =>
        /\b(ERROR|EXCEPTION|FATAL)\b/i.test(line)
    );

    const warnings = lines.filter(line =>
        !/\b(ERROR|EXCEPTION|FATAL)\b/i.test(line) &&
        /\b(WARNING|WARN)\b/i.test(line)
    );

    const info = lines.filter(line =>
        /\bINFO\b/i.test(line)
    );

    // Extract HTTP error status codes only
    const statusCodes = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/\b(?:HTTP\s*)?([45]\d{2})\b/gi)]
                .map(match => match[1])
        )
    )];

    // Extract request IDs
    const requestIds = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/request_id=([^\s]+)/gi)]
                .map(match => match[1])
        )
    )];

    // Extract diagnostic reason codes
    const reasons = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/reason=([A-Z0-9_]+)/gi)]
                .map(match => match[1])
        )
    )];

    // Extract latency measurements
    const latencyMatches = lines.flatMap(line =>
        [...line.matchAll(/latency_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    // Extract timeout measurements
    const timeoutMatches = lines.flatMap(line =>
        [...line.matchAll(/timeout_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    // Extract retry messages
    const retryLines = lines.filter(line =>
        /\bretry(?:ing)?\b/i.test(line)
    );

    // Extract configured retry delay
    const retryDelays = lines.flatMap(line =>
        [...line.matchAll(/retry_after=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    // Generate diagnostic findings from log evidence
    const incidents = [];

    if (
        statusCodes.includes("429") ||
        reasons.includes("RPM_LIMIT_EXCEEDED")
    ) {
        incidents.push({
            title: "Rate Limit Exceeded",
            severity: "High",
            evidence: "HTTP 429 or RPM_LIMIT_EXCEEDED detected.",
            cause: "Request volume may have exceeded the configured requests-per-minute limit.",
            action: "Check request volume, account limits, Retry-After values and exponential backoff."
        });
    }

    if (
        statusCodes.includes("401") ||
        reasons.includes("INVALID_API_KEY")
    ) {
        incidents.push({
            title: "Authentication Failure",
            severity: "High",
            evidence: "HTTP 401 or INVALID_API_KEY detected.",
            cause: "The API key may be incorrect, expired, revoked or configured for the wrong environment.",
            action: "Verify the API key, its status, project association and authentication headers."
        });
    }

    if (
        lines.some(line => /timeout|high response latency/i.test(line))
    ) {
        incidents.push({
            title: "Upstream Latency or Timeout",
            severity: "Medium",
            evidence: "Latency warning or timeout message detected.",
            cause: "The upstream service may be overloaded, experiencing network delays or processing requests slowly.",
            action: "Check upstream availability, response times, network connectivity and timeout settings."
        });
    }

    if (
        lines.some(line =>
            /\b(recovered|returned to normal|completed successfully)\b/i.test(line)
        )
    ) {
        incidents.push({
            title: "Service Recovery Detected",
            severity: "Info",
            evidence: "A recovery or successful completion message was found.",
            cause: "The application appears to have recovered in the supplied logs.",
            action: "Confirm that error rates remain normal and investigate the original incident to prevent recurrence."
        });
    }

    // Safely format lists
    const formatList = items => items.length
        ? items.map(item => `<li>${escapeHTML(item)}</li>`).join("")
        : "<li>None detected</li>";

    // Format incident diagnosis
    const incidentHTML = incidents.length
        ? incidents.map(incident => `
            <div class="diagnostic-incident">
                <h4>${escapeHTML(incident.title)}
                    (${escapeHTML(incident.severity)})
                </h4>
                <p><strong>Evidence:</strong> ${escapeHTML(incident.evidence)}</p>
                <p><strong>Possible cause:</strong> ${escapeHTML(incident.cause)}</p>
                <p><strong>Recommended investigation:</strong> ${escapeHTML(incident.action)}</p>
            </div>
        `).join("")
        : "<p>No specific incident patterns were detected. Review the full logs and application context.</p>";

    // Display complete analysis
    result.innerHTML = `
        <h3>Log Analysis Complete</h3>

        <h4>Log Summary</h4>
        <p><strong>Total log lines:</strong> ${lines.length}</p>
        <p><strong>Potential errors:</strong> ${errors.length}</p>
        <p><strong>Warnings:</strong> ${warnings.length}</p>
        <p><strong>Information messages:</strong> ${info.length}</p>

        <h4>Detected HTTP Error Status Codes</h4>
        <ul>${formatList(statusCodes)}</ul>

        <h4>Detected Error Reasons</h4>
        <ul>${formatList(reasons)}</ul>

        <h4>Request IDs</h4>
        <ul>${formatList(requestIds)}</ul>

        <h4>Performance Information</h4>
        <p><strong>Latency values:</strong> ${latencyMatches.length ? latencyMatches.map(value => value + " ms").join(", ") : "None detected"}</p>
        <p><strong>Timeout values:</strong> ${timeoutMatches.length ? timeoutMatches.map(value => value + " ms").join(", ") : "None detected"}</p>
        <p><strong>Retry messages:</strong> ${retryLines.length}</p>
        <p><strong>Retry delays:</strong> ${retryDelays.length ? retryDelays.map(value => value + " seconds").join(", ") : "None detected"}</p>

        <h4>Incident Diagnosis</h4>
        ${incidentHTML}

        <h4>Error Log Entries</h4>
        <pre>${escapeHTML(errors.length ? errors.join("\n") : "No errors identified.")}</pre>

        <h4>Warning Log Entries</h4>
        <pre>${escapeHTML(warnings.length ? warnings.join("\n") : "No warnings identified.")}</pre>

        <p><em>Note: Diagnoses are rule-based suggestions from the supplied log text, not confirmed root causes.</em></p>
    `;
}

// 6. TROUBLESHOOTING ASSISTANT
function troubleshoot() {
    const issue = document.getElementById("issue").value;
    const result = document.getElementById("troubleResult");

    const steps = {
        login: [
            "Verify username and password.",
            "Check authentication and SSO configuration.",
            "Inspect login errors and authentication logs.",
            "Check whether the account is locked."
        ],
        slow: [
            "Check network connectivity.",
            "Inspect application response times.",
            "Review server performance and resource usage.",
            "Check browser console for errors."
        ],
        sync: [
            "Verify integration connection.",
            "Check API authentication.",
            "Inspect synchronization logs.",
            "Verify field mapping and permissions."
        ],
        permission: [
            "Verify the user's assigned role.",
            "Check workspace and resource permissions.",
            "Review access control settings.",
            "Compare permissions with a working user."
        ],
        api: [
            "Verify the API endpoint and HTTP method.",
            "Check authentication tokens.",
            "Validate request headers and JSON body.",
            "Inspect HTTP status codes and API logs."
        ]
    };

    if (!steps[issue]) {
        result.textContent = "Please select a valid issue.";
        return;
    }

    result.innerHTML = `
        <h3>Investigation Checklist</h3>
        <ol>${steps[issue].map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
    `;
}

// 7. API REQUEST TESTER
async function sendRequest() {
    const method = document.getElementById("method").value;
    const url = document.getElementById("apiUrl").value.trim();
    const body = document.getElementById("requestBody").value;
    const result = document.getElementById("testResult");

    if (!url) {
        result.textContent = "Please enter an API endpoint.";
        return;
    }

    try {
        const options = { method, headers: {} };

        if (method === "POST" || method === "PUT") {
            if (body.trim()) {
                JSON.parse(body);
                options.headers["Content-Type"] = "application/json";
                options.body = body;
            }
        }

        result.textContent = "Sending request...";

        const response = await fetch(url, options);
        const responseText = await response.text();

        result.innerHTML = `
            <h3>Request Completed</h3>
            <p><strong>HTTP Status:</strong> ${response.status}</p>
            <p><strong>Status:</strong> ${escapeHTML(response.statusText)}</p>
            <p><strong>Successful:</strong> ${response.ok ? "Yes" : "No"}</p>
            <pre>${escapeHTML(responseText)}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Request Failed</h3>
            <p>${escapeHTML(error.message)}</p>
            <p>Check the endpoint, network connection and CORS restrictions.</p>
        `;
    }
}

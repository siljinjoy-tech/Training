
// CLOUD & AI SUPPORT ENGINEERING LAB
// Independent Technical Support Diagnostics Toolkit
// Version 5.0

// COMMON HELPER: Safely display user-provided text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// COMMON HELPER: Format lists safely
function formatList(items) {
    return items.length
        ? items.map(item => `<li>${escapeHTML(item)}</li>`).join("")
        : "<li>None detected</li>";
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
        result.textContent =
            "Please enter a valid HTTP status code (100-599).";
        return;
    }

    const diagnostics = {
        200: ["OK - Request Successful",
            "The server successfully processed the request.",
            "Verify that the returned data matches expectations."],

        201: ["Created",
            "A new resource was successfully created.",
            "Verify that the resource was created correctly."],

        400: ["Bad Request",
            "The server could not process invalid input.",
            "Check request parameters, JSON structure and required fields."],

        401: ["Unauthorized",
            "Authentication credentials are missing or invalid.",
            "Verify API tokens, authentication methods and authorization headers."],

        403: ["Forbidden",
            "The server understood the request but refused access.",
            "Check user permissions, account access and API scopes."],

        404: ["Not Found",
            "The requested resource or endpoint could not be found.",
            "Verify the API endpoint, resource ID and URL."],

        408: ["Request Timeout",
            "The request took too long.",
            "Check network connectivity and request latency."],

        409: ["Conflict",
            "The request conflicts with the current resource state.",
            "Check for duplicate operations or conflicting updates."],

        422: ["Unprocessable Content",
            "The server understood the request but could not process its content.",
            "Validate the submitted data and required fields."],

        429: ["Too Many Requests",
            "The client exceeded the allowed request rate.",
            "Check rate limits and Retry-After headers."],

        500: ["Internal Server Error",
            "The server encountered an unexpected condition.",
            "Investigate server logs and error traces."],

        502: ["Bad Gateway",
            "A gateway received an invalid response from an upstream server.",
            "Investigate upstream services and gateway logs."],

        503: ["Service Unavailable",
            "The server is temporarily unable to handle the request.",
            "Check service availability and maintenance status."],

        504: ["Gateway Timeout",
            "A gateway did not receive a timely response from an upstream server.",
            "Investigate upstream response times and network connectivity."]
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

// 3. ADVANCED API RESPONSE ANALYZER
function analyzeAPI() {
    const input = document.getElementById("apiInput").value.trim();
    const result = document.getElementById("apiResult");

    if (!input) {
        result.textContent = "Please paste an API response first.";
        return;
    }

    let data;

    // LEVEL 1: Parse JSON and identify its structure
    try {
        data = JSON.parse(input);
    } catch (error) {
        result.innerHTML = `
            <h3>Invalid API Response</h3>
            <p><strong>JSON parsing error:</strong>
            ${escapeHTML(error.message)}</p>

            <h4>What to investigate</h4>
            <ul>
                <li>Are property names enclosed in double quotes?</li>
                <li>Are commas placed correctly?</li>
                <li>Are opening and closing brackets present?</li>
                <li>Is the response actually JSON?</li>
            </ul>
        `;
        return;
    }

    const type = Array.isArray(data)
        ? "Array"
        : data === null
            ? "Null"
            : typeof data === "object"
                ? "Object"
                : typeof data === "string"
                    ? "String"
                    : typeof data === "number"
                        ? "Number"
                        : "Boolean";

    const isObject = data !== null &&
        typeof data === "object" &&
        !Array.isArray(data);

    const fields = isObject || Array.isArray(data)
        ? data.length !== undefined && Array.isArray(data)
            ? data.length
            : Object.keys(data).length
        : 0;

    // Read common response fields
    function getValue(source, keys) {
        if (!source || typeof source !== "object") {
            return undefined;
        }

        for (const key of keys) {
            if (source[key] !== undefined && source[key] !== null) {
                return source[key];
            }
        }

        return undefined;
    }

    // LEVEL 2: Inspect response structure and fields
    const httpStatusValue = getValue(data, [
        "status",
        "statusCode",
        "httpStatus"
    ]);

    const applicationCode = getValue(data, ["code"]);

    const message = getValue(data, [
        "message",
        "detail",
        "description"
    ]);

    const requestId = getValue(data, [
        "request_id",
        "requestId",
        "trace_id"
    ]);

    const success = getValue(data, ["success"]);

    const retryAfter = getValue(data, [
        "retry_after",
        "retryAfter"
    ]);

    const errorObject = getValue(data, ["error"]);

    // Only identify an HTTP status when explicitly provided
    const hasHttpStatus =
        httpStatusValue !== undefined &&
        Number.isInteger(Number(httpStatusValue)) &&
        Number(httpStatusValue) >= 100 &&
        Number(httpStatusValue) <= 599;

    const httpStatus = hasHttpStatus
        ? Number(httpStatusValue)
        : null;

    // Application code is not automatically an HTTP status
    const hasApplicationCode = applicationCode !== undefined;

    const errorDetails = errorObject &&
        typeof errorObject === "object"
        ? errorObject
        : null;

    const errorType = errorDetails
        ? errorDetails.type || errorDetails.name || "Not specified"
        : null;

    const errorMessage = errorDetails
        ? errorDetails.message || errorDetails.detail || "Not specified"
        : null;

    // Discover nested JSON field paths
    const nestedFields = [];

    function inspectNested(value, path, depth = 0) {
        if (
            depth > 5 ||
            value === null ||
            typeof value !== "object"
        ) {
            return;
        }

        for (const key of Object.keys(value)) {
            const currentPath = path
                ? `${path}.${key}`
                : key;

            nestedFields.push(currentPath);

            inspectNested(value[key], currentPath, depth + 1);
        }
    }

    if (data !== null && typeof data === "object") {
        inspectNested(data, "");
    }

    // LEVEL 3: Rule-based diagnostic investigation
    const findings = [];
    const actions = [];

    const combinedMessage = [
        message,
        errorMessage,
        errorType
    ].filter(Boolean).join(" ");

    const numericCode = Number(applicationCode);

    const isRateLimit =
        httpStatus === 429 ||
        numericCode === 429 ||
        /rate.?limit|too many requests/i.test(combinedMessage);

    const isAuthentication =
        httpStatus === 401 ||
        httpStatus === 403 ||
        numericCode === 401 ||
        numericCode === 403 ||
        /unauthorized|forbidden|invalid api key|authentication/i.test(
            combinedMessage
        );

    const isServerError =
        (httpStatus !== null && httpStatus >= 500) ||
        (numericCode >= 500 && numericCode <= 599);

    const isClientError =
        (httpStatus !== null && httpStatus >= 400 && httpStatus < 500) ||
        (numericCode >= 400 && numericCode < 500);

    if (success === false) {
        findings.push("The response contains success: false.");

        actions.push(
            "Inspect the error message and identify which operation failed."
        );
    }

    if (isRateLimit) {
        findings.push("Rate limit exceeded or suspected.");

        actions.push(
            "Check the account or project request limits."
        );

        actions.push(
            "Review request frequency and concurrent requests."
        );

        actions.push(
            "Check retry behaviour and consider exponential backoff."
        );

        if (retryAfter !== undefined) {
            actions.push(
                `The response specifies retry_after: ${retryAfter}. Confirm its unit and meaning in the API documentation.`
            );
        }
    }

    if (isAuthentication) {
        findings.push("Authentication or permission issue detected.");

        actions.push(
            "Verify API key validity, expiration and project association."
        );

        actions.push(
            "Check authentication headers and required permissions."
        );
    }

    if (isServerError) {
        findings.push("Server-side or upstream error indicated.");

        actions.push(
            "Check service availability and relevant server logs."
        );

        actions.push(
            "Investigate upstream dependencies and recent service changes."
        );
    }

    if (isClientError && !isRateLimit && !isAuthentication) {
        findings.push("Client request error indicated.");

        actions.push(
            "Check the endpoint, HTTP method and request parameters."
        );

        actions.push(
            "Validate the request body against the API documentation."
        );
    }

    if (findings.length === 0) {
        if (
            success === true ||
            (httpStatus !== null &&
                httpStatus >= 200 &&
                httpStatus < 300)
        ) {
            findings.push(
                "The response indicates a successful operation."
            );

            actions.push(
                "Confirm that the returned data matches the expected result."
            );
        } else {
            findings.push(
                "No specific failure pattern was identified from the available fields."
            );

            actions.push(
                "Review the API documentation and compare this response with the expected response."
            );
        }
    }

    // Safely display optional response fields
    const statusHTML = hasHttpStatus
        ? `<p><strong>HTTP status field:</strong> ${escapeHTML(httpStatus)}</p>`
        : `<p><strong>HTTP status:</strong> Not provided in this JSON body.</p>`;

    const applicationHTML = hasApplicationCode
        ? `<p><strong>Application code:</strong> ${escapeHTML(applicationCode)}</p>`
        : "";

    const successHTML = success !== undefined
        ? `<p><strong>Success indicator:</strong> ${escapeHTML(success)}</p>`
        : `<p><strong>Success indicator:</strong> Not provided</p>`;

    const errorHTML = errorObject !== undefined
        ? `
            <h4>Error Details</h4>
            <p><strong>Error type:</strong>
            ${escapeHTML(errorType || "Not specified")}</p>

            <p><strong>Error message:</strong>
            ${escapeHTML(errorMessage || "Not specified")}</p>
        `
        : "";

    // Display all three diagnostic levels
    result.innerHTML = `
        <h3>API Response Analysis Complete</h3>

        <h4>1. Response Structure</h4>
        <p><strong>JSON parsing:</strong> Successful</p>
        <p><strong>Response type:</strong> ${escapeHTML(type)}</p>
        <p><strong>Top-level fields:</strong> ${fields}</p>
        <p><strong>Discovered field paths:</strong> ${nestedFields.length}</p>

        <h4>2. Response Inspection</h4>
        ${statusHTML}
        ${applicationHTML}
        ${successHTML}

        <p><strong>Message:</strong>
        ${escapeHTML(message ?? "Not provided")}</p>

        <p><strong>Request ID:</strong>
        ${escapeHTML(requestId ?? "Not provided")}</p>

        <p><strong>Retry after:</strong>
        ${escapeHTML(retryAfter ?? "Not provided")}</p>

        ${errorHTML}

        <h4>Detected Field Paths</h4>
        <ul>${formatList(nestedFields)}</ul>

        <h4>3. Diagnostic Findings</h4>
        <ul>${formatList(findings)}</ul>

        <h4>Recommended TSE Investigation</h4>
        <ol>${actions.map(action =>
            `<li>${escapeHTML(action)}</li>`
        ).join("")}</ol>

        <h4>Original API Response</h4>
        <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>

        <p><em>Important: These are rule-based diagnostic suggestions.
        Confirm the actual HTTP status, API documentation and logs
        before identifying a root cause. A JSON body alone does not
        establish the HTTP response status.</em></p>
    `;
}

// 4. JSON INSPECTOR
function inspectJSON() {
    const input = document.getElementById("jsonInput").value;
    const result = document.getElementById("jsonResult");

    try {
        const data = JSON.parse(input);

        const type = Array.isArray(data)
            ? "Array"
            : data === null
                ? "Null"
                : typeof data === "object"
                    ? "Object"
                    : typeof data;

        const fields = data !== null && typeof data === "object"
            ? Object.keys(data).length
            : 0;

        result.innerHTML = `
            <h3>Valid JSON</h3>
            <p>Your JSON structure is valid.</p>
            <p><strong>Type:</strong> ${escapeHTML(type)}</p>
            <p><strong>Top-level fields:</strong> ${fields}</p>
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

// 5. APPLICATION LOG ANALYZER
function analyzeLogs() {
    const logs = document.getElementById("logInput").value;
    const result = document.getElementById("logResult");

    if (!logs.trim()) {
        result.textContent = "Please paste application logs first.";
        return;
    }

    const lines = logs.split(/\r?\n/).filter(
        line => line.trim() !== ""
    );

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

    const statusCodes = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/\b(?:HTTP\s*)?([45]\d{2})\b/gi)]
                .map(match => match[1])
        )
    )];

    const requestIds = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/request_id=([^\s]+)/gi)]
                .map(match => match[1])
        )
    )];

    const reasons = [...new Set(
        lines.flatMap(line =>
            [...line.matchAll(/reason=([A-Z0-9_]+)/gi)]
                .map(match => match[1])
        )
    )];

    const latencyMatches = lines.flatMap(line =>
        [...line.matchAll(/latency_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const timeoutMatches = lines.flatMap(line =>
        [...line.matchAll(/timeout_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const retryLines = lines.filter(line =>
        /\bretry(?:ing)?\b/i.test(line)
    );

    const retryDelays = lines.flatMap(line =>
        [...line.matchAll(/retry_after=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const incidents = [];

    if (
        statusCodes.includes("429") ||
        reasons.includes("RPM_LIMIT_EXCEEDED")
    ) {
        incidents.push({
            title: "Rate Limit Exceeded",
            severity: "High",
            evidence: "HTTP 429 or RPM_LIMIT_EXCEEDED detected.",
            cause: "Request volume may have exceeded the configured request limit.",
            action: "Check request volume, account limits, Retry-After values and backoff."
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

    if (lines.some(line => /timeout|high response latency/i.test(line))) {
        incidents.push({
            title: "Upstream Latency or Timeout",
            severity: "Medium",
            evidence: "Latency warning or timeout message detected.",
            cause: "An upstream service may be overloaded or experiencing delays.",
            action: "Check upstream availability, response times, network connectivity and timeout settings."
        });
    }

    if (lines.some(line =>
        /\b(recovered|returned to normal|completed successfully)\b/i.test(line)
    )) {
        incidents.push({
            title: "Service Recovery Detected",
            severity: "Info",
            evidence: "A recovery or successful completion message was found.",
            cause: "The application appears to have recovered in the supplied logs.",
            action: "Confirm that error rates remain normal and investigate the original incident."
        });
    }

    const incidentHTML = incidents.length
        ? incidents.map(incident => `
            <div class="diagnostic-incident">
                <h4>${escapeHTML(incident.title)}
                (${escapeHTML(incident.severity)})</h4>
                <p><strong>Evidence:</strong>
                ${escapeHTML(incident.evidence)}</p>
                <p><strong>Possible cause:</strong>
                ${escapeHTML(incident.cause)}</p>
                <p><strong>Recommended investigation:</strong>
                ${escapeHTML(incident.action)}</p>
            </div>
        `).join("")
        : "<p>No specific incident patterns were detected.</p>";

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
        <p><strong>Latency values:</strong>
        ${latencyMatches.length
            ? latencyMatches.map(value => value + " ms").join(", ")
            : "None detected"}</p>

        <p><strong>Timeout values:</strong>
        ${timeoutMatches.length
            ? timeoutMatches.map(value => value + " ms").join(", ")
            : "None detected"}</p>

        <p><strong>Retry messages:</strong> ${retryLines.length}</p>

        <p><strong>Retry delays:</strong>
        ${retryDelays.length
            ? retryDelays.map(value => value + " seconds").join(", ")
            : "None detected"}</p>

        <h4>Incident Diagnosis</h4>
        ${incidentHTML}

        <h4>Error Log Entries</h4>
        <pre>${escapeHTML(errors.length ? errors.join("\n") : "No errors identified.")}</pre>

        <h4>Warning Log Entries</h4>
        <pre>${escapeHTML(warnings.length ? warnings.join("\n") : "No warnings identified.")}</pre>

        <p><em>Diagnoses are rule-based suggestions, not confirmed root causes.</em></p>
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
        <ol>${steps[issue].map(step =>
            `<li>${escapeHTML(step)}</li>`
        ).join("")}</ol>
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
        const parsedURL = new URL(url);

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
            throw new Error("Only HTTP and HTTPS URLs are supported.");
        }

        const options = {
            method,
            headers: {}
        };

        if (["POST", "PUT", "PATCH"].includes(method)) {
            if (body.trim()) {
                JSON.parse(body);
                options.headers["Content-Type"] = "application/json";
                options.body = body;
            }
        }

        result.textContent = "Sending request...";

        const response = await fetch(url, options);
        const responseText = await response.text();

        let formattedResponse = responseText;

        try {
            formattedResponse = JSON.stringify(
                JSON.parse(responseText),
                null,
                2
            );
        } catch (error) {
            // Keep the original response if it is not JSON
        }

        result.innerHTML = `
            <h3>Request Completed</h3>
            <p><strong>HTTP Status:</strong> ${response.status}</p>
            <p><strong>Status:</strong> ${escapeHTML(response.statusText)}</p>
            <p><strong>Successful:</strong> ${response.ok ? "Yes" : "No"}</p>
            <h4>Response Body</h4>
            <pre>${escapeHTML(formattedResponse)}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Request Failed</h3>
            <p>${escapeHTML(error.message)}</p>
            <p>Check the endpoint, network connection, JSON body and CORS restrictions.</p>
        `;
    }
}

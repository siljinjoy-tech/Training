
/*
  CLOUD & AI SUPPORT ENGINEERING LAB
  Version 6.0

  Beginner-friendly explanations across all tools.
  Uses simulated diagnostics and rule-based analysis.
*/

// =====================================================
// 1. COMMON HELPER FUNCTIONS
// =====================================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderExplanation(title, meaning, investigations) {
    return `
        <div class="explanation">
            <h4>What does this mean?</h4>
            <p>${escapeHTML(meaning)}</p>

            <h4>What should I investigate?</h4>
            <ul>
                ${investigations.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>
        </div>
    `;
}

function formatList(items) {
    return items.length
        ? items.map(item => `<li>${escapeHTML(item)}</li>`).join("")
        : "<li>None detected</li>";
}

function getStatusInfo(code) {
    const statuses = {
        200: ["OK", "The request was completed successfully."],
        201: ["Created", "A new resource was successfully created."],
        204: ["No Content", "The request succeeded, but the server returned no response body."],
        301: ["Moved Permanently", "The requested resource has moved to another URL."],
        302: ["Found", "The resource is temporarily available at another URL."],
        400: ["Bad Request", "The request contains invalid or missing information."],
        401: ["Unauthorized", "The request could not be authenticated."],
        403: ["Forbidden", "The user or application does not have permission to access this resource."],
        404: ["Not Found", "The requested endpoint or resource could not be found."],
        408: ["Request Timeout", "The request took too long to complete."],
        409: ["Conflict", "The request conflicts with the current state of a resource."],
        422: ["Unprocessable Content", "The request was understood, but its data could not be processed."],
        429: ["Too Many Requests", "The request limit has been exceeded."],
        500: ["Internal Server Error", "The server encountered an unexpected problem."],
        502: ["Bad Gateway", "A gateway received an invalid response from another service."],
        503: ["Service Unavailable", "The service is temporarily unable to handle requests."],
        504: ["Gateway Timeout", "A gateway did not receive a timely response from another service."]
    };

    return statuses[code] || null;
}

// =====================================================
// 2. NAVIGATION
// =====================================================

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

// =====================================================
// 3. HTTP STATUS CODE ANALYZER
// =====================================================

function analyzeStatus() {
    const input = document.getElementById("statusCode").value.trim();
    const result = document.getElementById("statusResult");
    const code = Number(input);

    if (!input || !Number.isInteger(code) || code < 100 || code > 599) {
        result.textContent = "Please enter a valid HTTP status code between 100 and 599.";
        return;
    }

    const status = getStatusInfo(code);
    const category = Math.floor(code / 100);

    const categories = {
        1: "Informational response",
        2: "Successful response",
        3: "Redirection response",
        4: "Client error",
        5: "Server error"
    };

    let meaning = status
        ? status[1]
        : `This is a ${categories[category].toLowerCase()}. The exact meaning depends on the HTTP status code and API documentation.`;

    let investigations = [];

    if (category === 2) {
        investigations = [
            "Verify that the expected data was returned.",
            "Check whether the application processed the response correctly.",
            "Look for missing or unexpected fields."
        ];
    } else if (category === 3) {
        investigations = [
            "Check the redirect destination.",
            "Verify the requested URL.",
            "Check whether the application handles redirects correctly."
        ];
    } else if (category === 4) {
        investigations = [
            "Check the request URL, parameters and request body.",
            "Verify authentication and permissions where relevant.",
            "Compare the request with the API documentation."
        ];
    } else if (category === 5) {
        investigations = [
            "Check application and server logs.",
            "Investigate upstream service availability.",
            "Check response times and recent service failures.",
            "Record the request ID if available."
        ];
    } else {
        investigations = [
            "Review the HTTP response headers.",
            "Check the API documentation.",
            "Verify how the application handles this response."
        ];
    }

    result.innerHTML = `
        <h3>HTTP Status Analysis</h3>
        <h4>${code} - ${escapeHTML(status ? status[0] : categories[category])}</h4>
        <p><strong>Category:</strong> ${escapeHTML(categories[category])}</p>
        ${renderExplanation("Status explanation", meaning, investigations)}
    `;
}

// =====================================================
// 4. API RESPONSE ANALYZER
// =====================================================

function analyzeAPI() {
    const input = document.getElementById("apiInput").value;
    const result = document.getElementById("apiResult");

    if (!input.trim()) {
        result.textContent = "Please paste an API response first.";
        return;
    }

    try {
        const data = JSON.parse(input);

        const type = Array.isArray(data)
            ? "Array"
            : data === null
                ? "Null"
                : typeof data;

        const isObject = data !== null &&
            typeof data === "object" &&
            !Array.isArray(data);

        const fields = isObject ? Object.keys(data).length : 0;

        if (!isObject) {
            result.innerHTML = `
                <h3>API Response Successfully Parsed</h3>
                <p><strong>Response type:</strong> ${escapeHTML(type)}</p>
                <p><strong>Top-level fields:</strong> ${fields}</p>
                ${renderExplanation(
                    "Response structure",
                    "The JSON is valid, but it is not an object containing named response fields.",
                    [
                        "Check the API documentation to understand the returned structure.",
                        "Verify whether the application expects an object, array or individual value."
                    ]
                )}
                <h4>Original Response</h4>
                <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>
            `;
            return;
        }

        const code = data.code ?? data.statusCode ?? data.status;
        const success = data.success;
        const message = data.message;
        const requestId = data.request_id ?? data.requestId;
        const error = data.error;

        const errorObject = error && typeof error === "object"
            ? error
            : {};

        const errorType = errorObject.type ?? errorObject.name;
        const errorMessage = errorObject.message ??
            (typeof error === "string" ? error : null);

        const retryAfter = errorObject.retry_after ??
            data.retry_after ?? data.retryAfter;

        let meaning = "The API returned valid JSON. However, the response alone does not confirm whether the operation succeeded.";

        let investigations = [
            "Compare the response with the API documentation.",
            "Check whether the returned data matches what the application expected.",
            "Use the request ID to search available application logs, if supported."
        ];

        const numericCode = Number(code);
        const status = Number.isFinite(numericCode)
            ? getStatusInfo(numericCode)
            : null;

        if (success === true) {
            meaning = "The API reports that the operation succeeded. This does not necessarily mean the application received every piece of data it expected.";

            investigations = [
                "Verify that the returned data is complete.",
                "Check whether the application processed the response correctly.",
                "Look for missing or unexpected fields."
            ];
        } else if (success === false) {
            meaning = message
                ? `The API reports that the operation failed. Its message says: ${message}`
                : "The API reports that the requested operation failed.";

            investigations = [
                "Read the error details returned by the API.",
                "Check the request body and parameters.",
                "Look for the same request ID in available logs.",
                "Compare the request with the API documentation."
            ];
        }

        if (status) {
            meaning += ` Response code ${numericCode} (${status[0]}): ${status[1]}`;
        } else if (code !== undefined) {
            meaning += ` The response includes code ${code}; check the API documentation to confirm its meaning.`;
        }

        // More specific investigation guidance for common problems
        if (numericCode === 429) {
            investigations = [
                "Check the number of requests being sent.",
                "Compare usage with the configured rate limit.",
                "Respect the retry-after value if supplied.",
                "Check whether the application is retrying too frequently."
            ];
        } else if (numericCode === 401) {
            investigations = [
                "Verify the API key or authentication token.",
                "Check whether the credentials have expired or been revoked.",
                "Verify authentication headers.",
                "Confirm the correct project and environment."
            ];
        } else if (numericCode === 403) {
            investigations = [
                "Check the user's permissions.",
                "Verify account and project access.",
                "Review API scopes and assigned roles."
            ];
        } else if (numericCode === 404) {
            investigations = [
                "Check the API endpoint URL.",
                "Verify the resource ID.",
                "Confirm that the resource exists in the correct environment."
            ];
        } else if (numericCode === 400 || numericCode === 422) {
            investigations = [
                "Validate the JSON request body.",
                "Check required fields and data types.",
                "Compare request parameters with the API documentation."
            ];
        } else if ([500, 502, 503, 504].includes(numericCode)) {
            investigations = [
                "Check service availability.",
                "Review server and upstream logs.",
                "Check response times and timeout settings.",
                "Record the request ID for further investigation."
            ];
        }

        const fieldRows = Object.entries(data).map(([key, value]) => `
            <tr>
                <td><strong>${escapeHTML(key)}</strong></td>
                <td>${escapeHTML(
                    value === null
                        ? "null"
                        : typeof value === "object"
                            ? JSON.stringify(value)
                            : String(value)
                )}</td>
            </tr>
        `).join("");

        result.innerHTML = `
            <h3>API Response Analysis Complete</h3>

            <h4>Technical Summary</h4>
            <p><strong>Response type:</strong> ${escapeHTML(type)}</p>
            <p><strong>Top-level fields:</strong> ${fields}</p>
            <p><strong>JSON validity:</strong> Valid</p>
            <p><strong>Success indicator:</strong> ${success === true ? "True" : success === false ? "False" : "Not provided"}</p>
            <p><strong>Response code:</strong> ${code !== undefined ? escapeHTML(code) : "Not provided"}</p>
            <p><strong>Request ID:</strong> ${escapeHTML(requestId ?? "Not provided")}</p>
            <p><strong>Error type:</strong> ${escapeHTML(errorType ?? "Not provided")}</p>
            <p><strong>Error message:</strong> ${escapeHTML(errorMessage ?? "Not provided")}</p>
            <p><strong>Retry after:</strong> ${retryAfter !== undefined ? escapeHTML(retryAfter) + " seconds" : "Not provided"}</p>

            ${renderExplanation("API explanation", meaning, investigations)}

            <h4>Response Fields</h4>
            <div style="overflow-x:auto;">
                <table>
                    <thead>
                        <tr><th>Field</th><th>Value</th></tr>
                    </thead>
                    <tbody>${fieldRows}</tbody>
                </table>
            </div>

            <h4>Original Response</h4>
            <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>

            <p><em>Note: This is a rule-based interpretation, not a confirmed root cause. Verify findings against the API documentation and available logs.</em></p>
        `;

    } catch (error) {
        result.innerHTML = `
            <h3>Invalid API Response</h3>
            ${renderExplanation(
                "Invalid JSON",
                "The text entered could not be parsed as valid JSON. The API response may have been copied incorrectly or may not be JSON.",
                [
                    "Check double quotation marks around property names.",
                    "Check commas between fields.",
                    "Remove trailing commas.",
                    "Make sure all brackets and quotation marks are closed."
                ]
            )}
            <p><strong>Technical detail:</strong> ${escapeHTML(error.message)}</p>
        `;
    }
}

// =====================================================
// 5. JSON INSPECTOR
// =====================================================

function inspectJSON() {
    const input = document.getElementById("jsonInput").value;
    const result = document.getElementById("jsonResult");

    if (!input.trim()) {
        result.textContent = "Please enter JSON to inspect.";
        return;
    }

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
            <h3>JSON Inspection Complete</h3>
            <p><strong>JSON validity:</strong> Valid</p>
            <p><strong>Data type:</strong> ${escapeHTML(type)}</p>
            <p><strong>Top-level fields or entries:</strong> ${fields}</p>

            ${renderExplanation(
                "JSON explanation",
                "Your JSON follows the correct syntax rules and can be read by a JSON parser. This confirms its structure is valid, but does not guarantee that the data is correct for the application.",
                [
                    "Check that required fields are present.",
                    "Verify field names and data types.",
                    "Compare the structure with the API documentation.",
                    "Check whether null or empty values are expected."
                ]
            )}

            <h4>Formatted JSON</h4>
            <pre>${escapeHTML(JSON.stringify(data, null, 2))}</pre>
        `;

    } catch (error) {
        result.innerHTML = `
            <h3>Invalid JSON</h3>
            ${renderExplanation(
                "JSON validation failed",
                "The JSON parser could not understand the supplied text. This usually means there is a syntax error.",
                [
                    "Check quotation marks around property names.",
                    "Check commas and brackets.",
                    "Remove trailing commas.",
                    "Review the parser error message to locate the problem."
                ]
            )}
            <p><strong>Technical detail:</strong> ${escapeHTML(error.message)}</p>
        `;
    }
}

// =====================================================
// 6. APPLICATION LOG ANALYZER
// =====================================================

function analyzeLogs() {
    const logs = document.getElementById("logInput").value;
    const result = document.getElementById("logResult");

    if (!logs.trim()) {
        result.textContent = "Please paste application logs first.";
        return;
    }

    const lines = logs.split(/\r?\n/).filter(line => line.trim());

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

    const latency = lines.flatMap(line =>
        [...line.matchAll(/latency_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const timeouts = lines.flatMap(line =>
        [...line.matchAll(/timeout_ms=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const retries = lines.filter(line =>
        /\bretry(?:ing)?\b/i.test(line)
    );

    const retryDelays = lines.flatMap(line =>
        [...line.matchAll(/retry_after=(\d+)/gi)]
            .map(match => Number(match[1]))
    );

    const incidents = [];

    if (statusCodes.includes("429") || reasons.includes("RPM_LIMIT_EXCEEDED")) {
        incidents.push("Possible rate-limit problem detected.");
    }

    if (statusCodes.includes("401") || reasons.includes("INVALID_API_KEY")) {
        incidents.push("Possible authentication problem detected.");
    }

    if (statusCodes.includes("403")) {
        incidents.push("Possible permission or access problem detected.");
    }

    if (statusCodes.includes("404")) {
        incidents.push("Possible missing endpoint or resource detected.");
    }

    if (statusCodes.some(code => ["500", "502", "503", "504"].includes(code))) {
        incidents.push("Possible server or upstream service problem detected.");
    }

    if (lines.some(line => /timeout|high response latency/i.test(line))) {
        incidents.push("Possible performance or timeout problem detected.");
    }

    if (lines.some(line => /\b(recovered|returned to normal|completed successfully)\b/i.test(line))) {
        incidents.push("A service recovery or successful completion message was detected.");
    }

    let meaning = `The analyzer examined ${lines.length} log lines. It found ${errors.length} error entries, ${warnings.length} warning entries and ${info.length} information entries.`;

    if (incidents.length) {
        meaning += " The log text also contains patterns that may indicate one or more incidents.";
    } else {
        meaning += " No specific incident patterns were identified by the current rules.";
    }

    const investigations = [
        "Start with the error entries and identify the affected service.",
        "Use request IDs to connect related events across available logs.",
        "Compare timestamps to understand the order of events.",
        "Check warning messages for possible early indicators.",
        "Compare HTTP status codes with the API documentation.",
        "Confirm whether the issue is still happening or has recovered."
    ];

    result.innerHTML = `
        <h3>Log Analysis Complete</h3>

        <h4>Log Summary</h4>
        <p><strong>Total log lines:</strong> ${lines.length}</p>
        <p><strong>Potential errors:</strong> ${errors.length}</p>
        <p><strong>Warnings:</strong> ${warnings.length}</p>
        <p><strong>Information messages:</strong> ${info.length}</p>

        ${renderExplanation("Log analysis explanation", meaning, investigations)}

        <h4>Detected HTTP Error Status Codes</h4>
        <ul>${formatList(statusCodes)}</ul>

        <h4>Detected Error Reasons</h4>
        <ul>${formatList(reasons)}</ul>

        <h4>Request IDs</h4>
        <ul>${formatList(requestIds)}</ul>

        <h4>Performance Information</h4>
        <p><strong>Latency values:</strong> ${latency.length ? latency.map(value => value + " ms").join(", ") : "None detected"}</p>
        <p><strong>Timeout values:</strong> ${timeouts.length ? timeouts.map(value => value + " ms").join(", ") : "None detected"}</p>
        <p><strong>Retry messages:</strong> ${retries.length}</p>
        <p><strong>Retry delays:</strong> ${retryDelays.length ? retryDelays.map(value => value + " seconds").join(", ") : "None detected"}</p>

        <h4>Potential Incidents</h4>
        <ul>${formatList(incidents)}</ul>

        <h4>Error Log Entries</h4>
        <pre>${escapeHTML(errors.join("\n") || "No errors identified.")}</pre>

        <h4>Warning Log Entries</h4>
        <pre>${escapeHTML(warnings.join("\n") || "No warnings identified.")}</pre>

        <p><em>Note: Log classifications and incident findings are rule-based suggestions, not confirmed root causes.</em></p>
    `;
}

// =====================================================
// 7. TROUBLESHOOTING ASSISTANT
// =====================================================

function troubleshoot() {
    const issue = document.getElementById("issue").value;
    const result = document.getElementById("troubleResult");

    const scenarios = {
        login: {
            title: "Login Problem",
            meaning: "A user is unable to sign in to the application. This could involve credentials, authentication or account access.",
            checks: [
                "Verify the username and password.",
                "Check whether the account is locked or disabled.",
                "Inspect authentication and SSO logs.",
                "Check whether other users can log in."
            ]
        },
        slow: {
            title: "Slow Application",
            meaning: "The application is taking longer than expected to respond. The cause may involve the network, browser, application or backend service.",
            checks: [
                "Check network connectivity.",
                "Compare response times for different users.",
                "Inspect browser developer tools and network requests.",
                "Review application and server performance logs."
            ]
        },
        sync: {
            title: "Synchronization Problem",
            meaning: "Information is not transferring or updating correctly between connected systems.",
            checks: [
                "Verify the integration connection.",
                "Check API authentication.",
                "Inspect synchronization logs.",
                "Verify field mapping and permissions.",
                "Check when the last successful synchronization occurred."
            ]
        },
        permission: {
            title: "Permission Problem",
            meaning: "A user cannot access a feature or resource. The issue may involve roles, permissions or access configuration.",
            checks: [
                "Verify the user's assigned role.",
                "Check workspace and resource permissions.",
                "Review access control settings.",
                "Compare permissions with a working user."
            ]
        },
        api: {
            title: "API Problem",
            meaning: "An application request is not behaving as expected. The problem may involve the endpoint, authentication, request data or server response.",
            checks: [
                "Verify the API endpoint and HTTP method.",
                "Check authentication tokens and headers.",
                "Validate the request body and parameters.",
                "Inspect HTTP status codes and API logs.",
                "Use the request ID to trace the request if available."
            ]
        }
    };

    const scenario = scenarios[issue];

    if (!scenario) {
        result.textContent = "Please select a troubleshooting issue.";
        return;
    }

    result.innerHTML = `
        <h3>${escapeHTML(scenario.title)}</h3>
        ${renderExplanation(
            "Troubleshooting explanation",
            scenario.meaning,
            scenario.checks
        )}
    `;
}

// =====================================================
// 8. API REQUEST TESTER
// =====================================================

async function sendRequest() {
    const method = document.getElementById("method").value;
    const url = document.getElementById("apiUrl").value.trim();
    const body = document.getElementById("requestBody").value;
    const result = document.getElementById("testResult");

    if (!url) {
        result.textContent = "Please enter an API endpoint.";
        return;
    }

    const options = {
        method,
        headers: {}
    };

    if (["POST", "PUT", "PATCH"].includes(method) && body.trim()) {
        try {
            JSON.parse(body);
        } catch (error) {
            result.innerHTML = `
                <h3>Invalid Request Body</h3>
                ${renderExplanation(
                    "Request validation failed",
                    "The request body is not valid JSON, so the request was not sent.",
                    [
                        "Check quotation marks and commas.",
                        "Check opening and closing brackets.",
                        "Make sure the JSON matches the API documentation."
                    ]
                )}
                <p><strong>Technical detail:</strong> ${escapeHTML(error.message)}</p>
            `;
            return;
        }

        options.headers["Content-Type"] = "application/json";
        options.body = body;
    }

    result.textContent = "Sending API request...";

    try {
        const response = await fetch(url, options);
        const responseText = await response.text();

        let meaning;
        let investigations;

        if (response.ok) {
            meaning = `The server returned HTTP ${response.status}. This is a successful HTTP response. However, you should still verify whether the returned data is what the application expected.`;

            investigations = [
                "Check the response body.",
                "Verify that the expected data was returned.",
                "Confirm that the application processed the response correctly."
            ];
        } else {
            const status = getStatusInfo(response.status);

            meaning = status
                ? `The server returned HTTP ${response.status} (${status[0]}). ${status[1]}`
                : `The server returned HTTP ${response.status}. Check the API documentation for the exact meaning.`;

            investigations = [
                "Check the response body for additional error details.",
                "Verify the request URL, method and headers.",
                "Check authentication and permissions where relevant.",
                "Look for the request in available server logs."
            ];
        }

        result.innerHTML = `
            <h3>API Request Completed</h3>

            <h4>Technical Result</h4>
            <p><strong>HTTP status:</strong> ${response.status}</p>
            <p><strong>Status text:</strong> ${escapeHTML(response.statusText)}</p>
            <p><strong>HTTP request successful:</strong> ${response.ok ? "Yes" : "No"}</p>

            ${renderExplanation(
                "Request explanation",
                meaning,
                investigations
            )}

            <h4>Response Body</h4>
            <pre>${escapeHTML(responseText || "Empty response body")}</pre>
        `;

    } catch (error) {
        result.innerHTML = `
            <h3>API Request Failed</h3>

            ${renderExplanation(
                "Request failure explanation",
                "The browser could not complete the request. This does not automatically mean the API server is down. The problem could involve the network, URL, browser security restrictions or connection settings.",
                [
                    "Verify the endpoint URL.",
                    "Check your internet connection.",
                    "Check whether the API server is reachable.",
                    "Check browser console and network errors.",
                    "Check whether the API allows browser requests through CORS."
                ]
            )}

            <p><strong>Technical detail:</strong> ${escapeHTML(error.message)}</p>
        `;
    }
}

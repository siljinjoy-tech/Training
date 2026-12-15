
// SaaS Support Diagnostics Toolkit
// Complete JavaScript functionality

// 1. SIDEBAR NAVIGATION
function showTool(toolId, button) {
    document.querySelectorAll(".tool").forEach(tool => {
        tool.classList.remove("active");
    });

    document.querySelectorAll(".nav").forEach(nav => {
        nav.classList.remove("active");
    });

    document.getElementById(toolId).classList.add("active");
    button.classList.add("active");
}

// 2. HTTP STATUS CODE ANALYZER
function analyzeStatus() {
    const code = Number(document.getElementById("statusCode").value);
    const result = document.getElementById("statusResult");

    if (!Number.isInteger(code) || code < 100 || code > 599) {
        result.innerHTML = "Please enter a valid HTTP status code (100-599).";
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
            <h3>${code} - ${diagnostic[0]}</h3>
            <p><strong>Explanation:</strong></p>
            <p>${diagnostic[1]}</p>
            <p><strong>Recommended Troubleshooting:</strong></p>
            <p>${diagnostic[2]}</p>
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

        result.innerHTML = `
            <h3>API Response Successfully Parsed</h3>
            <p><strong>Response Type:</strong> ${Array.isArray(data) ? "Array" : typeof data}</p>
            <p><strong>Fields:</strong> ${Object.keys(data).length}</p>
            <pre>${JSON.stringify(data, null, 2)}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Invalid API Response</h3>
            <p>${error.message}</p>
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
            <pre>${JSON.stringify(data, null, 2)}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Invalid JSON</h3>
            <p>${error.message}</p>
            <p>Check commas, quotation marks and brackets.</p>
        `;
    }
}

// 5. APPLICATION LOG ANALYZER
function analyzeLogs() {
    const logs = document.getElementById("logInput").value;
    const result = document.getElementById("logResult");

    if (!logs.trim()) {
        result.innerHTML = "Please paste application logs first.";
        return;
    }

    const lines = logs.split("\n");

    const errors = lines.filter(line =>
        /error|exception|failed|fatal/i.test(line)
    );

    const warnings = lines.filter(line =>
        /warning|timeout|retry/i.test(line)
    );

    result.innerHTML = `
        <h3>Log Analysis Complete</h3>
        <p><strong>Total log lines:</strong> ${lines.length}</p>
        <p><strong>Potential errors:</strong> ${errors.length}</p>
        <p><strong>Warnings:</strong> ${warnings.length}</p>

        <h4>Errors</h4>
        <pre>${errors.length ? errors.join("\n") : "No errors identified."}</pre>

        <h4>Warnings</h4>
        <pre>${warnings.length ? warnings.join("\n") : "No warnings identified."}</pre>
    `;
}

// 6. TROUBLESHOOTING ASSISTANT
function troubleshoot() {
    const issue = document.getElementById("issue").value;
    const result = document.getElementById("troubleResult");

    const steps = {
        login: ["Verify username and password.", "Check authentication and SSO configuration.", "Inspect login errors and authentication logs.", "Check whether the account is locked."],
        slow: ["Check network connectivity.", "Inspect application response times.", "Review server performance and resource usage.", "Check browser console for errors."],
        sync: ["Verify integration connection.", "Check API authentication.", "Inspect synchronization logs.", "Verify field mapping and permissions."],
        permission: ["Verify the user's assigned role.", "Check workspace and resource permissions.", "Review access control settings.", "Compare permissions with a working user."],
        api: ["Verify the API endpoint and HTTP method.", "Check authentication tokens.", "Validate request headers and JSON body.", "Inspect HTTP status codes and API logs."]
    };

    result.innerHTML = `
        <h3>Investigation Checklist</h3>
        <ol>${steps[issue].map(step => `<li>${step}</li>`).join("")}</ol>
    `;
}

// 7. API REQUEST TESTER
async function sendRequest() {
    const method = document.getElementById("method").value;
    const url = document.getElementById("apiUrl").value.trim();
    const body = document.getElementById("requestBody").value;
    const result = document.getElementById("testResult");

    if (!url) {
        result.innerHTML = "Please enter an API endpoint.";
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

        result.innerHTML = "Sending request...";

        const response = await fetch(url, options);
        const responseText = await response.text();

        result.innerHTML = `
            <h3>Request Completed</h3>
            <p><strong>HTTP Status:</strong> ${response.status}</p>
            <p><strong>Status:</strong> ${response.statusText}</p>
            <p><strong>Successful:</strong> ${response.ok ? "Yes" : "No"}</p>
            <pre>${responseText.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
        `;
    } catch (error) {
        result.innerHTML = `
            <h3>Request Failed</h3>
            <p>${error.message}</p>
            <p>Check the endpoint, network connection and CORS restrictions.</p>
        `;
    }
}

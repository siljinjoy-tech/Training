
// SaaS Support Diagnostics Toolkit
// HTTP Status Code Analyzer

function analyzeStatus() {

    // Get the status code entered by the user
    const input = document.getElementById("statusCode");

    const result = document.getElementById("result");

    const statusCode = Number(input.value);

    // Check whether the input is valid
    if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {

        result.innerHTML = "Please enter a valid HTTP status code (100-599).";

        return;
    }

    // Diagnostic database
    const diagnostics = {

        200: {
            title: "OK - Request Successful",
            explanation: "The server successfully processed the request.",
            solution: "No troubleshooting required. Check the returned data if the issue persists."
        },

        201: {
            title: "Created",
            explanation: "The request successfully created a new resource.",
            solution: "Verify that the resource was created correctly."
        },

        400: {
            title: "Bad Request",
            explanation: "The server could not process the request due to invalid input.",
            solution: "Check request parameters, JSON structure and required fields."
        },

        401: {
            title: "Unauthorized",
            explanation: "The request lacks valid authentication credentials.",
            solution: "Verify the API token, authentication method and authorization header."
        },

        403: {
            title: "Forbidden",
            explanation: "The server understood the request but refused access.",
            solution: "Check user permissions, account access and API scopes."
        },

        404: {
            title: "Not Found",
            explanation: "The requested resource or endpoint could not be found.",
            solution: "Verify the API endpoint, resource ID and URL."
        },

        408: {
            title: "Request Timeout",
            explanation: "The server did not receive the complete request in time.",
            solution: "Check network connectivity and investigate request latency."
        },

        409: {
            title: "Conflict",
            explanation: "The request conflicts with the current resource state.",
            solution: "Check for duplicate operations or conflicting updates."
        },

        422: {
            title: "Unprocessable Content",
            explanation: "The server understood the request but could not process its content.",
            solution: "Validate the submitted data and required field values."
        },

        429: {
            title: "Too Many Requests",
            explanation: "The client has exceeded the allowed request rate.",
            solution: "Check rate limits and Retry-After headers. Implement appropriate retry logic."
        },

        500: {
            title: "Internal Server Error",
            explanation: "The server encountered an unexpected condition.",
            solution: "Investigate server logs, error traces and recent application changes."
        },

        502: {
            title: "Bad Gateway",
            explanation: "A gateway received an invalid response from an upstream server.",
            solution: "Investigate upstream services, gateway logs and service connectivity."
        },

        503: {
            title: "Service Unavailable",
            explanation: "The server is temporarily unable to handle the request.",
            solution: "Check service availability, maintenance status and server capacity."
        },

        504: {
            title: "Gateway Timeout",
            explanation: "A gateway did not receive a timely response from an upstream server.",
            solution: "Investigate upstream response times, network connectivity and timeouts."
        }

    };

    // Find the diagnostic information
    const diagnostic = diagnostics[statusCode];

    // Display the result
    if (diagnostic) {

        result.innerHTML = `
            <h3>${statusCode} - ${diagnostic.title}</h3>

            <p><strong>Explanation:</strong></p>
            <p>${diagnostic.explanation}</p>

            <p><strong>Recommended Troubleshooting:</strong></p>
            <p>${diagnostic.solution}</p>
        `;

    } else {

        result.innerHTML = `
            <h3>HTTP Status Code: ${statusCode}</h3>
            <p>No specific diagnostic entry is available yet.</p>
            <p>Investigate the response body and relevant application logs.</p>
        `;

    }

}

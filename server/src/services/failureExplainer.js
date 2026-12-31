/**
 * Simple rule-based failure explainer.
 * Distinguishes the observed failure reason (confirmed fact)
 * from possible causes a developer can investigate.
 * Does not use AI or machine learning.
 */
function explainFailure({ statusCode, expectedStatus, errorCode, errorMessage, timeoutMs }) {
  if (errorCode === "ECONNABORTED") {
    return {
      reason: `Request timed out after ${timeoutMs} ms`,
      possibleCauses: [
        "The target API is overloaded or stuck processing a slow query.",
        "Network latency or packet loss prevented a timely response.",
        "A downstream dependency inside the API is hanging.",
      ],
    };
  }

  if (errorCode === "ECONNREFUSED") {
    return {
      reason: "Connection refused by target host",
      possibleCauses: [
        "The target server or service process is not running.",
        "The port number in the service URL is incorrect.",
        "A firewall is blocking incoming connections to that port.",
      ],
    };
  }

  if (errorCode === "ENOTFOUND") {
    return {
      reason: "DNS lookup failed — hostname could not be resolved",
      possibleCauses: [
        "There is a typo in the domain name.",
        "DNS records are misconfigured or unavailable.",
        "The host machine has lost internet/network connectivity.",
      ],
    };
  }

  if (statusCode === 500) {
    return {
      reason: "Target API returned HTTP 500 Internal Server Error",
      possibleCauses: [
        "An unhandled exception occurred in the target backend.",
        "Database connectivity or configuration error on the target service.",
      ],
    };
  }

  if (statusCode === 502 || statusCode === 504) {
    return {
      reason: `Target API returned HTTP ${statusCode} Gateway Error`,
      possibleCauses: [
        "A reverse proxy or load balancer could not reach the upstream app.",
        "The upstream service crashed or timed out.",
      ],
    };
  }

  if (statusCode === 503) {
    return {
      reason: "Target API returned HTTP 503 Service Unavailable",
      possibleCauses: [
        "The target service is temporarily down for maintenance or restarting.",
        "The server is overloaded and rejecting new requests.",
      ],
    };
  }

  if (statusCode === 429) {
    return {
      reason: "Target API returned HTTP 429 Too Many Requests",
      possibleCauses: [
        "API rate limits have been exceeded by monitoring checks or traffic.",
      ],
    };
  }

  if (statusCode === 401 || statusCode === 403) {
    return {
      reason: `Target API returned HTTP ${statusCode} Authorization Error`,
      possibleCauses: [
        "The endpoint requires authentication credentials or an API key.",
        "Access permissions for this endpoint were changed.",
      ],
    };
  }

  if (statusCode === 404) {
    return {
      reason: "Target API returned HTTP 404 Not Found",
      possibleCauses: [
        "The configured endpoint path does not exist or was renamed.",
        "The route is missing on the target server.",
      ],
    };
  }

  if (statusCode !== null && statusCode !== undefined) {
    return {
      reason: `Received HTTP ${statusCode} (expected HTTP ${expectedStatus})`,
      possibleCauses: [
        "The endpoint behavior changed and now returns a different status code.",
        "The configured expected HTTP status for this service may need updating.",
      ],
    };
  }

  return {
    reason: errorMessage || "Request failed without an HTTP response",
    possibleCauses: [
      "Network connection was interrupted before receiving a response.",
      "The target API may be unreachable from the monitoring server.",
    ],
  };
}

module.exports = { explainFailure };

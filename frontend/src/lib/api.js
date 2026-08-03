// Centralized API client for authenticated requests.
// Handles:
// - Automatic Bearer token attachment
// - 401 detection → logout event dispatch
// - Consistent error shape
// - Base URL from environment (once we set that up)

const API_BASE = 'http://localhost:8000/api/v1'

// Custom error class so callers can distinguish network vs API errors
export class ApiError extends Error {
    constructor(message, status, data) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.data = data
    }
}

/**
 * Authenticated fetch wrapper.
 * @param {string} path - API path relative to base (e.g. '/category/')
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<any>} - Parsed JSON response
 * @throws {ApiError} - On any non-2xx response or network failure
 */
export async function apiFetch(path, options = {}) {
    const accessToken = localStorage.getItem('access_token')

    // Build headers — default to JSON, allow override
    const headers = {
        'Content-Type': 'application/json',
        ...(accessToken && { 'Authorization': 'Bearer ' + accessToken }),
        ...options.headers,
    }

    let response
    try {
        response = await fetch(API_BASE + path, {
            ...options,
            headers,
        })
    } catch (networkError) {
        throw new ApiError(
            'Cannot connect to server. Check your connection.',
            0,
            null
        )
    }

    // Handle 401 globally: dispatch a custom event that AuthContext listens for
    if (response.status === 401) {
        window.dispatchEvent(new CustomEvent('auth:expired'))
        throw new ApiError(
            'Your session has expired. Please log in again.',
            401,
            null
        )
    }

    // 204 No Content — no body to parse (e.g. DELETE responses)
    if (response.status === 204) {
        return null
    }

    // Parse response body (may be JSON or empty)
    let data = null
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
        data = await response.json()
    }

    if (!response.ok) {
        throw new ApiError(
            extractErrorMessage(data) || `Request failed (${response.status})`,
            response.status,
            data
        )
    }

    return data
}

/**
 * Extract a human-readable message from DRF error responses.
 * DRF returns errors in several shapes — this normalizes them.
 */
function extractErrorMessage(data) {
    if (!data) return null
    
    // {"detail": "..."}
    if (typeof data.detail === 'string') return data.detail
    
    // {"non_field_errors": ["..."]}
    if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
        return data.non_field_errors[0]
    }
    
    // {"field_name": ["error message"]} — grab first field error
    for (const key in data) {
        const value = data[key]
        if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'string') {
            return value[0]
        }
        if (typeof value === 'string') {
            return value
        }
    }
    
    return null
}
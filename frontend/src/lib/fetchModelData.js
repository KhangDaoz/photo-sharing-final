const API_BASE = "https://ndrkvt-5001.csb.app/api";

async function fetchModel(url, options = {}) {
  const token = localStorage.getItem("authToken");
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  if (isFormData) {
    delete headers["Content-Type"];
  } else if (options.body && typeof options.body === "object") {
    options.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorText = `Request failed: ${response.status}`;
      try {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errorBody = await response.json();
          if (errorBody) {
            errorText =
              errorBody.message || errorBody.error || JSON.stringify(errorBody);
          }
        } else {
          const errorBody = await response.text();
          if (errorBody) {
            errorText = errorBody.slice(0, 200);
          }
        }
      } catch (parseErr) {
        // ignore parse errors and keep default message
      }

      const err = new Error(errorText);
      err.status = response.status;
      throw err;
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return await response.json();
    }

    return await response.text();
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    throw error;
  }
}

export default fetchModel;

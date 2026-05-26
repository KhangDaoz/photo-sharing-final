
const API_BASE = "http://localhost:5001/api";

async function fetchModel(url, options = {}) {
  const token = localStorage.getItem('authToken');

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  }

  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers
    })
    
    if (!response.ok) {
      const err = new Error(`Request failed: ${response.status}`);
      throw err;
    }

    const result = await response.json();
    return result;
  }
  catch(error) {
    console.error(`Error fetching ${url}:`, error);
    throw error;
  }
 }

 export default fetchModel;
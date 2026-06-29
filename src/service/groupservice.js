// Contoh helper yang disarankan dokumen
async function apiCall(endpoint, body) {
  try {
    const res = await fetch(`http://localhost:5003${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const json = await res.json();

    if (json.metaData.code === 200) {
      return { success: true, data: json.response.data, messages: json.metaData.message };
    } else {
      return { success: false, messages: json.metaData.message };
    }
  } catch (error) {
    return { success: false, messages: ['Gagal terhubung ke server'] };
  }
}
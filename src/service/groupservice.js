const BASE_URL = 'http://localhost:5003';

async function apiCall(endpoint, body) {
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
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


export const getGroups = (page = 1, filter = { id: '', name: '', active: '' }) =>
  apiCall(`/api/group/list?p=${page}`, filter);

export const getGroupById = (id) =>
  apiCall('/api/group/get', { id });

export const addGroup = (group_name, active) =>
  apiCall('/api/group/add', { group_id: -1, group_name, active });

export const editGroup = (group_id, group_name, active) =>
  apiCall('/api/group/edit', { group_id, group_name, active });

export const deleteGroup = (group_id) =>
  apiCall('/api/group/delete', { group_id });
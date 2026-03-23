// src/api/base44Client.js
const API_URL = 'http://10.8.1.78:3000/api';

export const base44 = {
  entities: {
    Coletor: {
      list: () => fetch(`${API_URL}/coletores`).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/coletores`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
      update: (id, data) => fetch(`${API_URL}/coletores/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
      delete: (id) => fetch(`${API_URL}/coletores/${id}`, { method: 'DELETE' }).then(res => res.json()),
    },
    Funcionario: {
      list: () => fetch(`${API_URL}/funcionarios`).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/funcionarios`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
      update: (id, data) => fetch(`${API_URL}/funcionarios/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
      delete: (id) => fetch(`${API_URL}/funcionarios/${id}`, { method: 'DELETE' }).then(res => res.json()),
    },
    HistoricoAtribuicao: {
      list: () => fetch(`${API_URL}/historico`).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/historico`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
    }
  },
  auth: {
    me: async () => ({ id: 'calili', full_name: 'Lucca Calili', email: 'admin@lcalili.com.br', role: 'admin' }),
    logout: () => { window.location.href = '/'; },
    deleteAccount: async () => { alert("Conta bloqueada para exclusão por segurança."); }
  }
};
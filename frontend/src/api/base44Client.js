// src/api/base44Client.js
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';

// Função auxiliar para pegar os headers dinamicamente
const getHeaders = () => {
  const userJson = localStorage.getItem('user_lcalili');
  const user = userJson ? JSON.parse(userJson) : null;
  
  return {
    'Content-Type': 'application/json',
    'role': user?.role || 'comum',
    'empresa_id': user?.empresa_id || '' // CRUCIAL para filtrar Matriz/Filial
  };
};

export const base44 = {
  entities: {
    Empresa: {
      list: () => fetch(`${API_URL}/empresas`, { headers: getHeaders() }).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/empresas`, { 
        method: 'POST', 
        headers: getHeaders(), 
        body: JSON.stringify(data) 
      }).then(res => res.json()),
    },
    Coletor: {
      list: () => fetch(`${API_URL}/coletores`, { headers: getHeaders() }).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/coletores`, { 
        method: 'POST', 
        headers: getHeaders(), 
        body: JSON.stringify(data) 
      }).then(res => res.json()),
      update: (id, data) => fetch(`${API_URL}/coletores/${id}`, { 
        method: 'PUT', 
        headers: getHeaders(), 
        body: JSON.stringify(data) 
      }).then(res => res.json()),
      delete: (id) => fetch(`${API_URL}/coletores/${id}`, { 
        method: 'DELETE', 
        headers: getHeaders() 
      }).then(res => res.json()),
    },
    Funcionario: {
      list: () => fetch(`${API_URL}/funcionarios`, { headers: getHeaders() }).then(res => res.json()),
      create: (data) => fetch(`${API_URL}/funcionarios`, { 
        method: 'POST', 
        headers: getHeaders(), 
        body: JSON.stringify(data) 
      }).then(res => res.json()),
      update: (id, data) => fetch(`${API_URL}/funcionarios/${id}`, { 
        method: 'PUT', 
        headers: getHeaders(), 
        body: JSON.stringify(data) 
      }).then(res => res.json()),
      delete: (id) => fetch(`${API_URL}/funcionarios/${id}`, { 
        method: 'DELETE', 
        headers: getHeaders() 
      }).then(res => res.json()),
    },
    HistoricoAtribuicao: {
      list: () => fetch(`${API_URL}/historico`, { headers: getHeaders() }).then(res => res.json()),
    }
  },
  auth: {
    login: (email, senha) => fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    }).then(res => {
      if (!res.ok) throw new Error('Falha no login');
      return res.json();
    }),
    logout: () => { 
      localStorage.removeItem('user_lcalili');
      window.location.href = '/'; 
    }
  }
};
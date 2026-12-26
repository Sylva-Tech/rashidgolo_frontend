import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import './styles.css';

const initialDataElement = document.getElementById('app-data');
let initialData = {};
try { initialData = initialDataElement ? JSON.parse(initialDataElement.textContent) : {}; }
catch { initialData = {}; }

hydrateRoot(
  document.getElementById('root'),
  <React.StrictMode>
    <BrowserRouter>
      <App initialData={initialData} />
    </BrowserRouter>
  </React.StrictMode>
);

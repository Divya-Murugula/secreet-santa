
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from 'react-oidc-context';

import App from './App';
import { ExchangeProvider } from './context/ExchangeContext';
import './style.css';

const cognitoAuthConfig = {
  authority: 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_Wgd2ySadr',
  client_id: '6cglvgeopu9h138kprldmod8kd',
  redirect_uri: 'https://secreet-santa.amplify.app/',
  response_type: 'code',
  scope: 'phone openid email'
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider {...cognitoAuthConfig}>
      <BrowserRouter>
        <ExchangeProvider>
          <App />
        </ExchangeProvider>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);

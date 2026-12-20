
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react';

import { useAuth } from 'react-oidc-context';

import {
  loadExchanges,
  saveExchanges
} from '../services/storage';

const ExchangeContext = createContext();

const API_URL =
  'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

export function ExchangeProvider({ children }) {
  const auth = useAuth();
  const accessToken = auth.user?.access_token;

  const [exchanges, setExchanges] = useState(loadExchanges);

  const [activeExchange, setActiveExchange] = useState(() => {
    const savedId = localStorage.getItem('activeExchangeId');

    return loadExchanges().find(
      exchange => String(exchange.id) === savedId
    ) || null;
  });

  const [currentParticipant, setCurrentParticipant] = useState(
    () => localStorage.getItem('currentParticipant') || ''
  );

  const [isOrganizer, setIsOrganizer] = useState(false);

  // Remove old authentication token from previous version
  useEffect(() => {
    localStorage.removeItem('participantToken');
  }, []);

  // AUTHENTICATION HEADERS
  const getAuthHeaders = useCallback(() => {
    if (!accessToken) {
      throw new Error(
        'You are not authenticated. Please log in again.'
      );
    }

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`
    };
  }, [accessToken]);

  // UPDATE LOCAL EXCHANGE DATA
  const updateExchanges = useCallback((updated) => {
    setExchanges(updated);
    saveExchanges(updated);
  }, []);

  // MAP LAMBDA RESPONSE
  const mapExchange = useCallback((result) => ({
    id: result.exchangeId,
    groupName: result.name,
    organizer: result.organizer,
    budget: Number(result.budget),
    date: result.exchangeDate,
    code: result.code,
    restrictedPairs: result.restrictedPairs || [],
    assignments: null,
    drawGenerated: Boolean(result.drawGenerated),
    participants: result.participants || [],
    myWishlist: result.myWishlist || [],
    assignedTo: result.assignedTo || null,
    assignedWishlist: result.assignedWishlist || []
  }), []);

  // SAVE PARTICIPANT SESSION
  const saveParticipantSession = useCallback((exchangeId, name) => {
    setCurrentParticipant(name);

    localStorage.setItem(
      'currentParticipant',
      name
    );

    localStorage.setItem(
      'activeExchangeId',
      String(exchangeId)
    );
  }, []);

  // RESTORE EXCHANGE AFTER REFRESH
  useEffect(() => {
    if (!auth.isAuthenticated || !accessToken) {
      return;
    }

    const savedId = localStorage.getItem('activeExchangeId');

    if (!savedId) {
      return;
    }

    let cancelled = false;

    async function restoreExchange() {
      try {
        const response = await fetch(
          `${API_URL}/exchanges/${encodeURIComponent(savedId)}`,
          {
            method: 'GET',
            headers: getAuthHeaders()
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'Unable to restore exchange.'
          );
        }

        if (cancelled) return;

        const restored = mapExchange(result);

        setIsOrganizer(result.isOrganizer === true);
        setActiveExchange(restored);

        const existing = loadExchanges();

        const updated = [
          ...existing.filter(item => item.id !== restored.id),
          restored
        ];

        updateExchanges(updated);

      } catch (error) {
        console.error(
          'Exchange restoration failed:',
          error
        );
      }
    }

    restoreExchange();

    return () => {
      cancelled = true;
    };
  }, [
    auth.isAuthenticated,
    accessToken,
    getAuthHeaders,
    mapExchange,
    updateExchanges
  ]);

  // SAVE ACTIVE EXCHANGE ID
  useEffect(() => {
    if (activeExchange?.id) {
      localStorage.setItem(
        'activeExchangeId',
        String(activeExchange.id)
      );
    }
  }, [activeExchange]);

  // SAVE CURRENT PARTICIPANT
  useEffect(() => {
    if (currentParticipant) {
      localStorage.setItem(
        'currentParticipant',
        currentParticipant
      );
    } else {
      localStorage.removeItem('currentParticipant');
    }
  }, [currentParticipant]);

  // CREATE EXCHANGE
  async function createExchange(data) {
    const response = await fetch(
      `${API_URL}/exchanges`,
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: data.groupName.trim(),
          organizer: data.organizer.trim(),
          budget: Number(data.budget),
          exchangeDate: data.date,
          restrictedPairs: data.restrictedPairs || []
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || 'Failed to create exchange.'
      );
    }

    if (!result.exchangeId) {
      throw new Error(
        'Invalid response from the Lambda API.'
      );
    }

    const newExchange = mapExchange(result);

    updateExchanges([
      ...exchanges.filter(
        item => item.id !== newExchange.id
      ),
      newExchange
    ]);

    setActiveExchange(newExchange);
    setIsOrganizer(true);

    saveParticipantSession(
      newExchange.id,
      data.organizer.trim()
    );

    return newExchange;
  }

  // JOIN EXCHANGE
  async function joinExchange(name, code) {
    try {
      const response = await fetch(
        `${API_URL}/exchanges/join`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            name: name.trim(),
            code: code.trim().toUpperCase()
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: result.message || 'Unable to join the exchange.'
        };
      }

      if (!result.exchangeId) {
        return {
          success: false,
          error: 'Invalid response from the Lambda API.'
        };
      }

      const joinedExchange = mapExchange(result);

      updateExchanges([
        ...exchanges.filter(
          item => item.id !== joinedExchange.id
        ),
        joinedExchange
      ]);

      setActiveExchange(joinedExchange);
      setIsOrganizer(result.isOrganizer === true);

      saveParticipantSession(
        joinedExchange.id,
        name.trim()
      );

      return {
        success: true,
        exchange: joinedExchange
      };

    } catch (error) {
      return {
        success: false,
        error: error.message || 'Unable to join the exchange.'
      };
    }
  }

  // GENERATE DRAW — ORGANIZER ONLY
  async function generateDraw() {
    if (!activeExchange?.id) {
      throw new Error(
        'Please select an exchange first.'
      );
    }

    const response = await fetch(
      `${API_URL}/exchanges/draw`,
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          exchangeId: activeExchange.id
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || 'Unable to generate draw.'
      );
    }

    // Refresh exchange information after draw
    const refreshResponse = await fetch(
      `${API_URL}/exchanges/${encodeURIComponent(activeExchange.id)}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );

    const refreshed = await refreshResponse.json();

    if (refreshResponse.ok && refreshed.exchangeId) {
      const updatedExchange = mapExchange(refreshed);

      setActiveExchange(updatedExchange);

      updateExchanges([
        ...exchanges.filter(
          item => item.id !== updatedExchange.id
        ),
        updatedExchange
      ]);

      setIsOrganizer(refreshed.isOrganizer === true);
    }

    return result;
  }

  // GET MY ASSIGNMENT
  async function getMyAssignment(exchangeId = activeExchange?.id) {
    if (!exchangeId) {
      throw new Error(
        'Please select an exchange first.'
      );
    }

    const response = await fetch(
      `${API_URL}/exchanges/assignment`,
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          exchangeId
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || 'Unable to retrieve your assignment.'
      );
    }

    return result;
  }

  // LOGOUT PARTICIPANT SESSION
  function logoutParticipant() {
    setCurrentParticipant('');
    setIsOrganizer(false);

    localStorage.removeItem('currentParticipant');
    localStorage.removeItem('participantToken');
  }

  return (
    <ExchangeContext.Provider
      value={{
        getAuthHeaders,
        exchanges,
        activeExchange,
        setActiveExchange,
        currentParticipant,
        setCurrentParticipant,
        createExchange,
        joinExchange,
        updateExchanges,
        generateDraw,
        getMyAssignment,
        logoutParticipant,
        isOrganizer
      }}
    >
      {children}
    </ExchangeContext.Provider>
  );
}

export function useExchange() {
  return useContext(ExchangeContext);
}

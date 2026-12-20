
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import {
  loadExchanges,
  saveExchanges
} from '../services/storage';

const ExchangeContext = createContext();

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

export function ExchangeProvider({ children }) {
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

  const [participantToken, setParticipantToken] = useState(
    () => localStorage.getItem('participantToken') || ''
  );

  useEffect(() => {
    if (activeExchange) {
      localStorage.setItem(
        'activeExchangeId',
        String(activeExchange.id)
      );
    }
  }, [activeExchange]);

  useEffect(() => {
    if (currentParticipant) {
      localStorage.setItem('currentParticipant', currentParticipant);
    }
  }, [currentParticipant]);

  useEffect(() => {
    if (participantToken) {
      localStorage.setItem('participantToken', participantToken);
    } else {
      localStorage.removeItem('participantToken');
    }
  }, [participantToken]);

  function updateExchanges(updated) {
    setExchanges(updated);
    saveExchanges(updated);
  }

  function saveParticipantSession(exchangeId, name, token) {
    setCurrentParticipant(name);
    setParticipantToken(token);

    localStorage.setItem('currentParticipant', name);
    localStorage.setItem('participantToken', token);
    localStorage.setItem('activeExchangeId', String(exchangeId));
  }

  async function createExchange(data) {
    const response = await fetch(`${API_URL}/exchanges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: data.groupName.trim(),
        organizer: data.organizer.trim(),
        budget: Number(data.budget),
        exchangeDate: data.date
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Failed to create exchange');
    }

    if (!result.participantToken) {
  throw new Error(
    'Participant token was not returned by the API. Check your Lambda response.'
  );
  }

    const saved = result.exchange;

    const newExchange = {
      id: saved.exchangeId,
      groupName: saved.name,
      organizer: saved.organizer,
      budget: Number(saved.budget),
      date: saved.exchangeDate,
      code: saved.code,
      restrictedPairs: saved.restrictedPairs || [],
      assignments: null,
      participants: saved.participants || []
    };

    updateExchanges([
      ...exchanges.filter(item => item.id !== newExchange.id),
      newExchange
    ]);

    setActiveExchange(newExchange);

    saveParticipantSession(
      newExchange.id,
      data.organizer.trim(),
      result.participantToken
    );

    return newExchange;
  }

  async function joinExchange(name, code) {
    const response = await fetch(`${API_URL}/exchanges/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name.trim(),
        code: code.trim().toUpperCase()
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.message || 'Unable to join the exchange.'
      };
    }

    if (!result.participantToken) {
  return {
    success: false,
    error: 'Participant token was not returned by the API. Check your Lambda response.'
  };
  }

    const saved = result.exchange;

    const joinedExchange = {
      id: saved.exchangeId,
      groupName: saved.name,
      organizer: saved.organizer,
      budget: Number(saved.budget),
      date: saved.exchangeDate,
      code: saved.code,
      restrictedPairs: saved.restrictedPairs || [],
      assignments: null,
      participants: saved.participants || []
    };

    const updated = [
      ...exchanges.filter(item => item.id !== joinedExchange.id),
      joinedExchange
    ];

    updateExchanges(updated);
    setActiveExchange(joinedExchange);

    saveParticipantSession(
      joinedExchange.id,
      name.trim(),
      result.participantToken
    );

    return {
      success: true,
      exchange: joinedExchange
    };
  }


async function generateDraw() {
  if (!activeExchange?.id || !participantToken) {
    throw new Error('Exchange or participant token is missing.');
  }

  const response = await fetch(`${API_URL}/exchanges/draw`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      exchangeId: activeExchange.id,
      participantToken
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Unable to generate draw.');
  }

  return result;
}

async function getMyAssignment() {
  if (!activeExchange?.id || !currentParticipant || !participantToken) {
    throw new Error('Participant session is missing.');
  }

  const response = await fetch(`${API_URL}/exchanges/assignment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      exchangeId: activeExchange.id,
      participantName: currentParticipant,
      participantToken
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Unable to load your assignment.');
  }

  return result;
}


  function logoutParticipant() {
    setCurrentParticipant('');
    setParticipantToken('');

    localStorage.removeItem('currentParticipant');
    localStorage.removeItem('participantToken');
  }

  return (
    <ExchangeContext.Provider
      value={{
        exchanges,
        activeExchange,
        setActiveExchange,
        currentParticipant,
        setCurrentParticipant,
        participantToken,
        setParticipantToken,
        createExchange,
        joinExchange,
        updateExchanges,
        generateDraw,
        getMyAssignment,
        logoutParticipant
      }}
    >
      {children}
    </ExchangeContext.Provider>
  );
}

export function useExchange() {
  return useContext(ExchangeContext);
}

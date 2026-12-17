
import { createContext, useContext, useEffect, useState } from 'react';
import { loadExchanges, saveExchanges } from '../services/storage';

const ExchangeContext = createContext();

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

  useEffect(() => {
    if (activeExchange) {
      localStorage.setItem('activeExchangeId', String(activeExchange.id));
    }
  }, [activeExchange]);

  useEffect(() => {
    if (currentParticipant) {
      localStorage.setItem('currentParticipant', currentParticipant);
    }
  }, [currentParticipant]);

  function updateExchanges(updated) {
    setExchanges(updated);
    saveExchanges(updated);
  }

  function createExchange(data) {
    let code;

    do {
      code = Math.random().toString(36).substring(2, 8).toUpperCase();
    } while (exchanges.some(exchange => exchange.code === code));

    const newExchange = {
      id: Date.now(),
      groupName: data.groupName.trim(),
      organizer: data.organizer.trim(),
      budget: Number(data.budget),
      date: data.date,
      code,
      restrictedPairs: [],
      assignments: null,
      participants: [
        {
          name: data.organizer.trim(),
          joinedAt: new Date().toISOString()
        }
      ]
    };

    updateExchanges([...exchanges, newExchange]);
    setActiveExchange(newExchange);
    setCurrentParticipant(data.organizer.trim());

    return newExchange;
  }

  function joinExchange(name, code) {
    const exchange = exchanges.find(
      item => item.code === code.trim().toUpperCase()
    );

    if (!exchange) {
      return {
        success: false,
        error: 'Invitation code not found. Please check the code.'
      };
    }

    const alreadyJoined = exchange.participants.some(
      person => person.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (alreadyJoined) {
      return {
        success: false,
        error: 'This name has already joined the exchange.'
      };
    }

    const updatedExchange = {
      ...exchange,
      participants: [
        ...exchange.participants,
        {
          name: name.trim(),
          joinedAt: new Date().toISOString()
        }
      ]
    };

    const updated = exchanges.map(item =>
      item.id === exchange.id ? updatedExchange : item
    );

    updateExchanges(updated);
    setActiveExchange(updatedExchange);
    setCurrentParticipant(name.trim());

    return { success: true, exchange: updatedExchange };
  }

  return (
    <ExchangeContext.Provider
      value={{
        exchanges,
        activeExchange,
        setActiveExchange,
        currentParticipant,
        setCurrentParticipant,
        createExchange,
        joinExchange,
        updateExchanges
      }}
    >
      {children}
    </ExchangeContext.Provider>
  );
}

export function useExchange() {
  return useContext(ExchangeContext);
}

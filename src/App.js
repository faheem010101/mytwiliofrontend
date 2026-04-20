import React, { useCallback, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { CallProvider, useCall } from './context/CallContext';

import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dialer from './components/Dialer/Dialer';
import CallHistory from './components/CallHistory/CallHistory';
import Messages from './components/Messages/Messages';
import Voicemail from './components/Voicemail/Voicemail';
import Contacts from './components/Contacts/Contacts';
import Settings from './components/Settings/Settings';
import ActiveCallBar from './components/ActiveCall/ActiveCallBar';
import InboundCallModal from './components/ActiveCall/InboundCallModal';
import UserProfile from './components/UserProfile/UserProfile';

import { useTwilioDevice } from './hooks/useTwilioDevice';
import { useSSE } from './hooks/useSSE';

function ToastContainer() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast--${t.type}`}
          onClick={() => removeToast(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

function AppShell() {
  const { activeView, setActiveView, showUserProfile, addToast, updateUnreadCount } = useApp();
  const { activeCall, showInboundCall } = useCall();
  const { makeCall, acceptCall, declineCall } = useTwilioDevice();

  const [newMessages, setNewMessages] = useState([]);
  const [newVoicemails, setNewVoicemails] = useState([]);

  const sseHandlers = {
    'inbound-call': useCallback((data) => {
      showInboundCall(data);
      addToast(`Incoming call from ${data.contactName || data.from}`, 'info');
    }, [showInboundCall, addToast]),

    'call-status': useCallback((data) => {
      if (['no-answer', 'busy', 'failed'].includes(data.status)) {
        addToast(`Missed call from ${data.contactName || data.from}`, 'error');
        updateUnreadCount('calls', (prev) => prev + 1);
      }
    }, [addToast, updateUnreadCount]),

    'new-message': useCallback((data) => {
      setNewMessages((prev) => [...prev, data]);
      addToast(`New message from ${data.contactName || data.from}`, 'info');
      updateUnreadCount('messages', (prev) => (typeof prev === 'number' ? prev + 1 : 1));
    }, [addToast, updateUnreadCount]),

    'new-voicemail': useCallback((data) => {
      setNewVoicemails((prev) => [...prev, data]);
      addToast(`New voicemail from ${data.contactName || data.from}`, 'info');
      updateUnreadCount('voicemails', (prev) => (typeof prev === 'number' ? prev + 1 : 1));
    }, [addToast, updateUnreadCount]),

    'voicemail-transcription': useCallback((data) => {
      console.log('Transcription received:', data.callSid);
    }, []),
  };

  useSSE(sseHandlers);

  function handleCall(number, contactName) {
    makeCall(number, contactName);
    setActiveView('dialer');
  }

  function handleMessage(phone) {
    setActiveView('messages');
  }

  const showCallBar = !!activeCall;

  return (
    <div className="app">
      <Sidebar />

      <div className="app__content">
        <Header />

        <div
          className="app__main"
          style={{
            paddingTop: showCallBar
              ? 'calc(var(--header-height) + var(--call-bar-height))'
              : 'var(--header-height)',
          }}
        >
          <div className="app__view">
            {activeView === 'dialer' && <Dialer onCall={handleCall} />}
            {activeView === 'calls' && <CallHistory onCall={handleCall} />}
            {activeView === 'messages' && <Messages newMessages={newMessages} />}
            {activeView === 'voicemail' && (
              <Voicemail onCall={handleCall} newVoicemails={newVoicemails} />
            )}
            {activeView === 'contacts' && (
              <Contacts onCall={handleCall} onMessage={handleMessage} />
            )}
            {activeView === 'settings' && (
              <div className="empty-state" style={{ height: '100%' }}>
                <div className="empty-state__icon">⚙</div>
                <div className="empty-state__title">Settings</div>
              </div>
            )}
          </div>

          {showUserProfile && <UserProfile />}
        </div>

        {showCallBar && <ActiveCallBar />}
      </div>

      {activeView === 'settings' && (
        <Settings onClose={() => setActiveView('dialer')} />
      )}
      <InboundCallModal onAccept={acceptCall} onDecline={declineCall} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <CallProvider>
          <AppShell />
        </CallProvider>
      </AppProvider>
    </ThemeProvider>
  );
}

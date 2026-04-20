import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const CallContext = createContext(null);

export function CallProvider({ children }) {
  const [activeCall, setActiveCall] = useState(null);
  const [inboundCall, setInboundCall] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const timerRef = useRef(null);
  const deviceRef = useRef(null);
  const callRef = useRef(null);

  useEffect(() => {
    if (activeCall) {
      timerRef.current = setInterval(() => {
        setCallDuration((d) => d + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setCallDuration(0);
      setIsMuted(false);
      setIsOnHold(false);
    }
    return () => clearInterval(timerRef.current);
  }, [activeCall]);

  const startCall = useCallback((info) => {
    setActiveCall(info);
    setCallDuration(0);
  }, []);

  const endCall = useCallback(() => {
    if (callRef.current) {
      try { callRef.current.disconnect(); } catch (_) {}
      callRef.current = null;
    }
    setActiveCall(null);
  }, []);

  const mute = useCallback(() => {
    if (callRef.current) {
      const next = !isMuted;
      callRef.current.mute(next);
      setIsMuted(next);
    }
  }, [isMuted]);

  const hold = useCallback(() => {
    setIsOnHold((h) => !h);
  }, []);

  const showInboundCall = useCallback((data) => {
    setInboundCall(data);
  }, []);

  const dismissInboundCall = useCallback(() => {
    setInboundCall(null);
  }, []);

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <CallContext.Provider
      value={{
        activeCall,
        inboundCall,
        callDuration,
        isMuted,
        isOnHold,
        deviceRef,
        callRef,
        startCall,
        endCall,
        mute,
        hold,
        showInboundCall,
        dismissInboundCall,
        formatDuration,
      }}
    >
      {children}
    </CallContext.Provider>
  );
}

export function useCall() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCall must be used within CallProvider');
  return ctx;
}

import { useEffect, useRef, useCallback } from 'react';

export function useSSE(handlers) {
  const esRef = useRef(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const connect = useCallback(() => {
    if (esRef.current) return;

    const clientId = `client_${Date.now()}`;
    const es = new EventSource(`/api/sse/events?clientId=${clientId}`);

    es.onopen = () => {
      console.log('SSE connected');
    };

    es.onerror = () => {
      console.warn('SSE connection lost, reconnecting...');
      es.close();
      esRef.current = null;
      setTimeout(connect, 3000);
    };

    const eventNames = [
      'inbound-call',
      'call-status',
      'new-message',
      'new-voicemail',
      'voicemail-transcription',
    ];

    eventNames.forEach((name) => {
      es.addEventListener(name, (evt) => {
        try {
          const data = JSON.parse(evt.data);
          const handler = handlersRef.current[name];
          if (handler) handler(data);
        } catch (err) {
          console.error('SSE parse error:', err);
        }
      });
    });

    esRef.current = es;
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
    };
  }, [connect]);
}

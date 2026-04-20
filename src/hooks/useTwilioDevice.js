import { useEffect, useCallback, useRef } from 'react';
import { Device } from '@twilio/voice-sdk';
import { fetchAccessToken } from '../api/token';
import { useCall } from '../context/CallContext';
import { useApp } from '../context/AppContext';

export function useTwilioDevice() {
  const { deviceRef, callRef, startCall, endCall, showInboundCall, dismissInboundCall } = useCall();
  const { addToast } = useApp();
  const initializingRef = useRef(false);

  const initDevice = useCallback(async () => {
    if (initializingRef.current || deviceRef.current) return;
    initializingRef.current = true;

    try {
      const { token } = await fetchAccessToken('dialpad_user');
      const device = new Device(token, {
        logLevel: 1,
        codecPreferences: ['opus', 'pcmu'],
        fakeLocalDTMF: true,
        enableRingingState: true,
        edge: ['singapore', 'roaming'],
        enableImprovedSignalingErrorPrecision: true,
      });

      device.on('registered', () => {
        console.log('Twilio Device registered');
        addToast('Phone ready', 'success');
      });

      device.on('error', (error) => {
        const code = error?.code || 'no code';
        const msg = error?.message || error?.description || 'Unknown device error';
        console.error('Twilio Device error:', { code, msg, full: error });
        addToast(`Device error [${code}]: ${msg}`, 'error');
      });

      device.on('incoming', (call) => {
        callRef.current = call;
        showInboundCall({
          callSid: call.parameters.CallSid,
          from: call.parameters.From,
          contactName: call.parameters.From,
        });

        call.on('disconnect', () => {
          dismissInboundCall();
          endCall();
        });

        call.on('cancel', () => {
          dismissInboundCall();
        });
      });

      device.on('tokenWillExpire', async () => {
        const { token: newToken } = await fetchAccessToken('dialpad_user');
        device.updateToken(newToken);
      });

      await device.register();
      deviceRef.current = device;
    } catch (err) {
      console.error('Failed to init Twilio Device:', err?.message || err);
      addToast('Failed to initialize phone. Check Twilio credentials.', 'error');
    } finally {
      initializingRef.current = false;
    }
  }, [deviceRef, callRef, startCall, endCall, showInboundCall, dismissInboundCall, addToast]);

  const makeCall = useCallback(async (toNumber, contactName) => {
    if (!deviceRef.current) {
      addToast('Phone not ready. Please wait...', 'error');
      return;
    }

    try {
      const call = await deviceRef.current.connect({
        params: {
          To: toNumber,
          From: process.env.REACT_APP_TWILIO_PHONE_NUMBER || '',
        },
      });

      callRef.current = call;
      startCall({ to: toNumber, contactName: contactName || toNumber, direction: 'outbound' });

      call.on('disconnect', () => {
        endCall();
      });

      call.on('error', (err) => {
        addToast(`Call error: ${err?.message || 'Unknown error'}`, 'error');
        endCall();
      });

      call.on('accept', () => {
        addToast('Call connected', 'success');
      });
    } catch (err) {
      console.error('Make call error:', err?.message || err);
      addToast(`Failed to make call: ${err?.message || 'Unknown error'}`, 'error');
    }
  }, [deviceRef, callRef, startCall, endCall, addToast]);

  const acceptCall = useCallback(() => {
    if (callRef.current) {
      callRef.current.accept();
      const from = callRef.current.parameters.From;
      startCall({ from, contactName: from, direction: 'inbound' });
      dismissInboundCall();
    }
  }, [callRef, startCall, dismissInboundCall]);

  const declineCall = useCallback(() => {
    if (callRef.current) {
      callRef.current.reject();
      callRef.current = null;
    }
    dismissInboundCall();
  }, [callRef, dismissInboundCall]);

  useEffect(() => {
    initDevice();
    return () => {
      if (deviceRef.current) {
        deviceRef.current.destroy();
        deviceRef.current = null;
      }
    };
  }, []);

  return { makeCall, acceptCall, declineCall };
}

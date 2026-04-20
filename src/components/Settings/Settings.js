import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

function Toggle({ active, onChange }) {
  return (
    <div className={`toggle ${active ? 'toggle--active' : ''}`} onClick={onChange}>
      <div className="toggle__thumb" />
    </div>
  );
}

export default function Settings({ onClose }) {
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useApp();

  const [micDevices, setMicDevices] = useState([]);
  const [speakerDevices, setSpeakerDevices] = useState([]);
  const [cameraDevices, setCameraDevices] = useState([]);
  const [selectedMic, setSelectedMic] = useState('default');
  const [selectedSpeaker, setSelectedSpeaker] = useState('default');
  const [selectedCamera, setSelectedCamera] = useState('default');
  const [aiIsolation, setAiIsolation] = useState(false);
  const [micPermission, setMicPermission] = useState('unknown');

  useEffect(() => {
    async function loadDevices() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicPermission('granted');
        stream.getTracks().forEach((t) => t.stop());

        const devices = await navigator.mediaDevices.enumerateDevices();
        setMicDevices(devices.filter((d) => d.kind === 'audioinput'));
        setSpeakerDevices(devices.filter((d) => d.kind === 'audiooutput'));
        setCameraDevices(devices.filter((d) => d.kind === 'videoinput'));
      } catch (err) {
        setMicPermission('denied');
        addToast('Microphone permission denied', 'error');
      }
    }
    loadDevices();
  }, [addToast]);

  function testSpeaker() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 440;
    gain.gain.value = 0.2;
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, 500);
    addToast('Speaker test played', 'info');
  }

  const twilioNumber = process.env.REACT_APP_TWILIO_PHONE_NUMBER || 'Not configured';

  return (
    <div className="settings-modal">
      <div className="settings-modal__overlay" onClick={onClose} />
      <div className="settings-modal__dialog">
        <div className="settings-modal__header">
          <h2 className="settings-modal__title">⚙ Hardware Settings</h2>
          <button className="settings-modal__close" onClick={onClose}>×</button>
        </div>

        {/* Microphone */}
        <div className="settings-modal__section">
          <div className="settings-modal__section-title">
            🎤 Microphone
            {micPermission === 'granted' && (
              <span className="settings-modal__indicator" />
            )}
            {micPermission === 'denied' && (
              <span style={{ color: 'var(--color-danger)', fontSize: 12 }}>Permission denied</span>
            )}
          </div>
          <div className="settings-modal__row">
            <span className="settings-modal__row-label">Input device</span>
            <select
              className="settings-modal__select"
              value={selectedMic}
              onChange={(e) => setSelectedMic(e.target.value)}
            >
              <option value="default">Default Microphone</option>
              {micDevices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Microphone ${d.deviceId.slice(0, 8)}`}
                </option>
              ))}
            </select>
          </div>

          <div className="checkbox-row" onClick={() => setAiIsolation((v) => !v)}>
            <div className={`checkbox ${aiIsolation ? 'checkbox--checked' : ''}`}>
              {aiIsolation && <span style={{ color: 'white', fontSize: 10 }}>✓</span>}
            </div>
            <span className="checkbox-label">AI Voice Isolation — Remove background noise</span>
          </div>
        </div>

        {/* Speaker / Headset */}
        <div className="settings-modal__section">
          <div className="settings-modal__section-title">🔊 Speaker / Headset</div>
          <div className="settings-modal__row">
            <span className="settings-modal__row-label">Output device</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select
                className="settings-modal__select"
                value={selectedSpeaker}
                onChange={(e) => setSelectedSpeaker(e.target.value)}
              >
                <option value="default">Default Speaker</option>
                {speakerDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Speaker ${d.deviceId.slice(0, 8)}`}
                  </option>
                ))}
              </select>
              <button className="settings-modal__btn" onClick={testSpeaker}>Test</button>
            </div>
          </div>
        </div>

        {/* Camera */}
        <div className="settings-modal__section">
          <div className="settings-modal__section-title">📹 Camera</div>
          <div className="settings-modal__row">
            <span className="settings-modal__row-label">Video device</span>
            <select
              className="settings-modal__select"
              value={selectedCamera}
              onChange={(e) => setSelectedCamera(e.target.value)}
            >
              <option value="default">Default Camera</option>
              {cameraDevices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Camera ${d.deviceId.slice(0, 8)}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Theme */}
        <div className="settings-modal__section">
          <div className="settings-modal__section-title">🎨 Appearance</div>
          <div className="settings-modal__row">
            <span className="settings-modal__row-label">Dark mode</span>
            <Toggle active={theme === 'dark'} onChange={toggleTheme} />
          </div>
        </div>

        {/* Twilio Info */}
        <div className="settings-modal__section">
          <div className="settings-modal__section-title">📞 Phone Number</div>
          <div className="settings-modal__row">
            <span className="settings-modal__row-label">Your number</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{twilioNumber}</span>
          </div>
        </div>

        <div>
          <div className="settings-modal__link">Advanced hardware settings</div>
          <div className="settings-modal__link" style={{ marginLeft: 16 }}>
            Customize notification & sounds
          </div>
        </div>
      </div>
    </div>
  );
}

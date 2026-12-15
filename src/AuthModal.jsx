import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { auth, db } from './firebase';
import { 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { audio } from './AudioService';

export default function AuthModal({ onClose, onSuccess, user, grantField }) {
  const [mode, setMode] = useState(!user ? 'login' : 'no_access');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const modalStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(5px)',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 10000, padding: '20px'
  };

  const boxStyle = {
    background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
    border: '2px solid #d4af37', borderRadius: '12px',
    padding: '30px', width: '100%', maxWidth: '400px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.8)', color: '#f8fafc',
    position: 'relative',
    fontFamily: 'serif'
  };

  const inputStyle = {
    width: '100%', padding: '12px', marginBottom: '15px',
    backgroundColor: 'rgba(0,0,0,0.4)', border: '1px solid #475569',
    borderRadius: '6px', color: '#f8fafc', fontSize: '1rem', boxSizing: 'border-box'
  };

  const buttonStyle = {
    width: '100%', padding: '12px', background: '#d4af37',
    color: '#000', border: 'none', borderRadius: '6px',
    fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer',
    textTransform: 'uppercase', letterSpacing: '1px', marginTop: '10px',
    textAlign: 'center', boxSizing: 'border-box'
  };

  const checkAccessAndSuccess = async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const docSnap = await getDoc(userRef);
      if (docSnap.exists() && docSnap.data()[grantField] === true) {
        if (audio.playSuccess) audio.playSuccess();
        onSuccess();
      } else {
        setMode('no_access');
        setError('');
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao verificar acesso no banco de dados.');
      if (audio.playError) audio.playError();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setMessage(''); setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await checkAccessAndSuccess(userCredential.user.uid);
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Email ou senha incorretos.');
      } else {
        setError('Erro ao fazer login: ' + err.message);
      }
      if (audio.playError) audio.playError();
    }
    setLoading(false);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    if (!email) {
      setError('Digite seu email primeiro.');
      if (audio.playError) audio.playError();
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('Um link de redefinição foi enviado para o seu email.');
      setMode('login');
      if (audio.playSuccess) audio.playSuccess();
    } catch (err) {
      setError('Erro ao redefinir senha: ' + err.message);
      if (audio.playError) audio.playError();
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setMode('login'); setEmail(''); setPassword(''); setError('');
  };

  return createPortal(
    <div style={modalStyle}>
      <div style={boxStyle}>
        <button 
          onClick={() => { if (audio.playClick) audio.playClick(); onClose(); }}
          onMouseEnter={() => audio.playHover && audio.playHover()}
          style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}
        >
          &times;
        </button>

        <h2 style={{ textAlign: 'center', color: '#d4af37', marginBottom: '20px', letterSpacing: '2px', textTransform: 'uppercase' }}>
          {mode === 'no_access' ? 'Acesso Restrito' : 'Identificação'}
        </h2>
        <div style={{ height: '1px', background: '#d4af37', margin: '0 auto 20px auto', width: '50px' }} />

        {error && (
          <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '4px', textAlign: 'center', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}
        {message && (
          <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: 'rgba(212, 175, 55, 0.2)', border: '1px solid #d4af37', color: '#fef08a', borderRadius: '4px', textAlign: 'center', fontSize: '0.9rem' }}>
            {message}
          </div>
        )}

        {mode === 'no_access' && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#cbd5e1', marginBottom: '10px' }}>
              Você está logado como <strong style={{color: '#d4af37'}}>{user?.email}</strong>, mas ainda não possui acesso a este conteúdo.
            </p>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '20px' }}>
              Caso já tenha adquirido, a liberação pode levar alguns instantes. Se não, adquira na nossa loja para liberar.
            </p>
            <a 
              href="https://pay.kiwify.com.br/0MLVbfD" target="_blank" rel="noopener noreferrer"
              style={{...buttonStyle, display: 'block', textDecoration: 'none', marginBottom: '10px'}}
            >
              🔓 Adquirir Acesso (R$ 19,90)
            </a>
            <a
              href="https://portal-clube-do-misterio.lovable.app/pacotes" target="_blank" rel="noopener noreferrer"
              style={{...buttonStyle, display: 'block', background: 'transparent', border: '1px solid rgba(212, 175, 55, 0.3)', color: '#d4af37', textDecoration: 'none', marginTop: '10px'}}
            >
              Ver Combos Promocionais
            </a>
            <button 
              onClick={() => { if (audio.playClick) audio.playClick(); handleLogout(); }}
              onMouseEnter={() => audio.playHover && audio.playHover()}
              style={{...buttonStyle, background: 'transparent', border: '1px solid #d4af37', color: '#d4af37'}}
            >
              Sair desta conta
            </button>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin}>
            <input 
              style={inputStyle} type="email" placeholder="Email (ex: detetive@email.com)" 
              value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
            <div style={{ position: 'relative' }}>
              <input 
                style={inputStyle} type={showPassword ? "text" : "password"} placeholder="Senha" 
                value={password} onChange={(e) => setPassword(e.target.value)} required 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline' }}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <div style={{ textAlign: 'right', marginBottom: '15px' }}>
              <button 
                type="button" 
                onClick={() => { if (audio.playClick) audio.playClick(); setMode('forgot'); }}
                style={{ background: 'none', border: 'none', color: '#d4af37', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline' }}
              >
                Esqueci minha senha
              </button>
            </div>
            <button 
              type="submit" disabled={loading}
              onMouseEnter={() => audio.playHover && audio.playHover()}
              onClick={() => audio.playClick && audio.playClick()}
              style={{...buttonStyle, opacity: loading ? 0.7 : 1, marginBottom: '15px'}}
            >
              {loading ? 'Acessando...' : 'Entrar'}
            </button>
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '10px' }}>Não tem uma conta?</p>
              <a 
                href="https://pay.kiwify.com.br/0MLVbfD" target="_blank" rel="noopener noreferrer"
                style={{...buttonStyle, display: 'block', background: 'transparent', border: '1px solid #d4af37', color: '#d4af37', textDecoration: 'none'}}
              >
                Adquirir Acesso (R$ 19,90)
              </a>
              <a
                href="https://portal-clube-do-misterio.lovable.app/pacotes" target="_blank" rel="noopener noreferrer"
                style={{...buttonStyle, display: 'block', background: 'transparent', border: '1px solid rgba(212, 175, 55, 0.3)', color: '#d4af37', textDecoration: 'none', marginTop: '10px'}}
              >
                Ver Combos Promocionais
              </a>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleReset}>
            <p style={{ textAlign: 'center', color: '#cbd5e1', fontSize: '0.9rem', marginBottom: '15px' }}>
              Digite seu email para receber um link de redefinição de senha.
            </p>
            <input 
              style={inputStyle} type="email" placeholder="Email" 
              value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
            <button 
              type="submit" disabled={loading}
              onMouseEnter={() => audio.playHover && audio.playHover()}
              onClick={() => audio.playClick && audio.playClick()}
              style={{...buttonStyle, opacity: loading ? 0.7 : 1}}
            >
              {loading ? 'Enviando...' : 'Enviar link'}
            </button>
            <button 
              type="button" 
              onClick={() => { if (audio.playClick) audio.playClick(); setMode('login'); setError(''); setMessage(''); }}
              style={{ width: '100%', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', marginTop: '15px', textDecoration: 'underline' }}
            >
              Voltar ao login
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

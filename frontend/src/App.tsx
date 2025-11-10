import { useState } from 'react';
import './App.css';
import { SignupForm } from './components/SignupForm';
import { LoginForm } from './components/LoginForm';
import { GeneratedCredentials } from './components/GeneratedCredentials';
import { Notification } from './components/Notification';
import { ClinicSignupResponse, LoginResponse, SignupPayload, LoginPayload } from './types/api';
import { loginMember, signupClinic } from './services/api';

type NotificationState = {
  message: string;
  tone: 'success' | 'error' | 'info';
};

function App() {
  const [signupLoading, setSignupLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [signupResult, setSignupResult] = useState<ClinicSignupResponse | null>(null);
  const [loginResult, setLoginResult] = useState<LoginResponse | null>(null);
  const [notification, setNotification] = useState<NotificationState | null>(null);

  const handleSignup = async (payload: SignupPayload) => {
    try {
      setSignupLoading(true);
      const result = await signupClinic(payload);
      setSignupResult(result);
      setLoginResult(null);
      setNotification({
        message: 'Clinic created successfully. Credentials are ready below.',
        tone: 'success',
      });
    } catch (error: unknown) {
      setNotification({
        message: error instanceof Error ? error.message : 'Failed to create clinic.',
        tone: 'error',
      });
    } finally {
      setSignupLoading(false);
    }
  };

  const handleLogin = async (payload: LoginPayload) => {
    try {
      setLoginLoading(true);
      const result = await loginMember(payload);
      setLoginResult(result);
      setNotification({
        message: result.message || 'U successfully login',
        tone: 'success',
      });
    } catch (error: unknown) {
      setNotification({
        message: error instanceof Error ? error.message : 'Login failed. Check your credentials.',
        tone: 'error',
      });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <main className="layout">
      <header className="hero">
        <div>
          <span className="badge">Clinic Connect</span>
          <h1>Onboard your clinic team in minutes</h1>
          <p>
            Create your clinic profile and instantly provision secure access credentials for the owner,
            staff, and worker roles. Manage logins with confidence using Supabase and NestJS.
          </p>
        </div>
      </header>
      {notification ? (
        <Notification
          tone={notification.tone}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      ) : null}
      <section className="grid-two">
        <SignupForm onSubmit={handleSignup} isLoading={signupLoading} />
        <LoginForm onSubmit={handleLogin} isLoading={loginLoading} />
      </section>
      <section className="results-section">
        <GeneratedCredentials result={signupResult} />
        {loginResult ? (
          <div className="card success-card">
            <div className="card-header">
              <h3>{loginResult.message}</h3>
            </div>
            <div className="success-details">
              <div>
                <span className="summary-label">Clinic</span>
                <span className="summary-value">{loginResult.clinic.name}</span>
              </div>
              <div>
                <span className="summary-label">Member role</span>
                <span className="tag">{loginResult.member.role}</span>
              </div>
              <div>
                <span className="summary-label">Member ID</span>
                <span className="summary-value code">{loginResult.member.memberId}</span>
              </div>
            </div>
          </div>
        ) : null}
      </section>
      <footer className="footer">
        <span>Powered by NestJS · Supabase · Vite</span>
      </footer>
    </main>
  );
}

export default App;


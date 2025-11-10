import { ChangeEvent, FormEvent, useState } from 'react';
import { LoginPayload } from '../types/api';

interface LoginFormProps {
  onSubmit: (payload: LoginPayload) => Promise<void>;
  isLoading: boolean;
}

const initialState: LoginPayload = {
  clinicId: '',
  memberId: '',
  password: '',
};

export function LoginForm({ onSubmit, isLoading }: LoginFormProps) {
  const [form, setForm] = useState<LoginPayload>(initialState);

  const handleChange =
    (field: keyof LoginPayload) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2>Member login</h2>
        <p>Use the generated member ID and password to access the workspace.</p>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Clinic ID</span>
          <input
            type="text"
            value={form.clinicId}
            onChange={handleChange('clinicId')}
            placeholder="Copy from signup response"
            required
          />
        </label>
        <label className="field">
          <span>Member ID</span>
          <input
            type="text"
            value={form.memberId}
            onChange={handleChange('memberId')}
            placeholder="e.g. 9f2a3b"
            required
          />
        </label>
        <label className="field field-wide">
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Enter your secure password"
            required
          />
        </label>
      </div>
      <button type="submit" className="secondary-button" disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
}


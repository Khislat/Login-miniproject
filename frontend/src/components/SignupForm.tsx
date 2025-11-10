import { ChangeEvent, FormEvent, useState } from 'react';
import { SignupPayload } from '../types/api';

interface SignupFormProps {
  onSubmit: (payload: SignupPayload) => Promise<void>;
  isLoading: boolean;
}

const initialForm: SignupPayload = {
  name: '',
  email: '',
  phone: '',
  address: '',
};

export function SignupForm({ onSubmit, isLoading }: SignupFormProps) {
  const [form, setForm] = useState<SignupPayload>(initialForm);

  const handleChange =
    (field: keyof SignupPayload) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit({
      ...form,
      phone: form.phone?.trim() || undefined,
      address: form.address?.trim() || undefined,
    });
    setForm(initialForm);
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2>Create your clinic</h2>
        <p>Register once and receive credentials for your owner, staff and worker.</p>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Clinic name</span>
          <input
            type="text"
            value={form.name}
            onChange={handleChange('name')}
            placeholder="Sunrise Dental Care"
            required
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="owner@sunrisedental.com"
            required
          />
        </label>
        <label className="field">
          <span>Phone</span>
          <input
            type="tel"
            value={form.phone || ''}
            onChange={handleChange('phone')}
            placeholder="+1 (555) 123-4567"
          />
        </label>
        <label className="field field-wide">
          <span>Address</span>
          <input
            type="text"
            value={form.address || ''}
            onChange={handleChange('address')}
            placeholder="123 Main Street, Springfield"
          />
        </label>
      </div>
      <button type="submit" className="primary-button" disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create clinic'}
      </button>
    </form>
  );
}


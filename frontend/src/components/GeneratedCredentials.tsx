import { ClinicSignupResponse } from '../types/api';

interface GeneratedCredentialsProps {
  result: ClinicSignupResponse | null;
}

export function GeneratedCredentials({ result }: GeneratedCredentialsProps) {
  if (!result) {
    return null;
  }

  return (
    <div className="card credentials-card">
      <div className="card-header">
        <h3>Credentials generated</h3>
        <p>Share credentials securely with the respective team members.</p>
      </div>
      <div className="credentials-summary">
        <div>
          <span className="summary-label">Clinic</span>
          <span className="summary-value">{result.clinic.name}</span>
        </div>
        <div>
          <span className="summary-label">Clinic ID</span>
          <span className="summary-value code">{result.clinic.id}</span>
        </div>
      </div>
      <div className="credentials-table">
        <div className="credentials-header">
          <span>Role</span>
          <span>Member ID</span>
          <span>Password</span>
        </div>
        {result.members.map((member) => (
          <div key={member.role} className="credentials-row">
            <span className="tag">{member.role}</span>
            <span className="code">{member.memberId}</span>
            <span className="code">{member.password}</span>
          </div>
        ))}
      </div>
      <p className="note">
        Please copy these credentials now. For security reasons they will not be shown again.
      </p>
    </div>
  );
}


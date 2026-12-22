import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';

const Login = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('mobile'); // 'mobile' | 'otp' | 'done'
  const [error, setError] = useState('');

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (mobile.trim().length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setStep('otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      setError('Please enter the 4-digit OTP (e.g. 1234).');
      return;
    }
    setError('');
    localStorage.setItem('sz_user_mobile', mobile);
    setStep('done');
  };

  return (
    <main className="login-page">
      <div className="login-card">
        {step === 'done' ? (
          <div style={{ textAlign: 'center' }}>
            <FiCheckCircle style={{ fontSize: 44, color: '#16a34a', marginBottom: 12 }} />
            <h2>Welcome Back!</h2>
            <p className="login-subtitle">Logged in with +91 {mobile}</p>
            <button
              className="btn-black login-submit-btn"
              onClick={() => navigate('/shop')}
            >
              Start Shopping
            </button>
          </div>
        ) : step === 'otp' ? (
          <>
            <h2>Verify OTP</h2>
            <p className="login-subtitle">Enter the 4-digit OTP sent to +91 {mobile}</p>
            <form onSubmit={handleVerifyOtp}>
              <label className="login-label">OTP Code</label>
              <div className="login-input-group">
                <input
                  type="text"
                  placeholder="Enter 4-digit OTP (e.g. 1234)"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  maxLength={4}
                  required
                />
              </div>
              {error && <p className="login-error-msg">{error}</p>}
              <button type="submit" className="btn-black login-submit-btn">
                Verify &amp; Login
              </button>
              <button
                type="button"
                className="btn-outline"
                style={{ width: '100%', marginTop: 10 }}
                onClick={() => {
                  setStep('mobile');
                  setOtp('');
                  setError('');
                }}
              >
                Change Number
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>Login / Signup</h2>
            <p className="login-subtitle">Enter your mobile number</p>
            <form onSubmit={handleSendOtp}>
              <label className="login-label">Mobile Number</label>
              <div className="login-input-group">
                <span className="login-prefix">+91</span>
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, ''));
                    setError('');
                  }}
                  maxLength={10}
                  required
                />
              </div>
              {error && <p className="login-error-msg">{error}</p>}
              <button type="submit" className="btn-black login-submit-btn">
                Send OTP
              </button>
            </form>
            <p className="login-terms">By continuing you agree to terms &amp; conditions</p>
          </>
        )}
      </div>
    </main>
  );
};

export default Login;

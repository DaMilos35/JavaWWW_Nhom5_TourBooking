import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { authApi } from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import { b2bEcosystemStore } from '../utils/b2bEcosystemStore';
import { toast } from 'react-toastify';
import { 
  FaIdCard, 
  FaPhone, 
  FaEnvelope, 
  FaUser, 
  FaLock, 
  FaEye, 
  FaEyeSlash, 
  FaPlane, 
  FaCheckCircle,
  FaKey,
  FaArrowLeft,
  FaShieldAlt,
  FaGoogle,
  FaFacebookF,
  FaBuilding
} from 'react-icons/fa';
import './AuthPages.css';

const RegisterPage = () => {
  const [accountType, setAccountType] = useState('PERSONAL');
  const [formData, setFormData] = useState({
    username: '', password: '', confirmPassword: '', email: '', fullName: '', phone: '', companyName: '', taxCode: '', department: '', address: ''
  });
  const [step, setStep] = useState(1); // 1: Thông tin đăng ký, 2: Xác thực OTP qua Gmail
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { user, login, register, socialLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer = null;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const checkPasswordStrength = (pass) => {
    let strength = 0;
    if (pass.length > 5) strength += 1;
    if (pass.length > 8) strength += 1;
    if (/[A-Z]/.test(pass)) strength += 1;
    if (/[0-9]/.test(pass)) strength += 1;
    if (/[^A-Za-z0-9]/.test(pass)) strength += 1;
    setPasswordStrength(Math.min(4, strength));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === 'password') {
      checkPasswordStrength(value);
    }
  };

  // Bước 1: Kiểm tra tính hợp lệ & Yêu cầu mã OTP qua Gmail
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      toast.error('Vui lòng nhập họ và tên của bạn!');
      return;
    }
    const cleanUsername = formData.username.trim();
    if (!cleanUsername || cleanUsername.length < 3) {
      toast.error('Tên đăng nhập phải có ít nhất 3 ký tự!');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
      toast.error('Tên đăng nhập chỉ được chứa chữ cái, chữ số, dấu gạch dưới hoặc dấu chấm!');
      return;
    }
    if (formData.phone && !/^(0|\+84)[0-9]{9,10}$/.test(formData.phone.trim().replace(/\s/g, ''))) {
      toast.error('Số điện thoại không hợp lệ (cần 10 chữ số, ví dụ: 0912345678)!');
      return;
    }
    if (!formData.email || !/^[A-Za-z0-9+_.-]+@(.+)$/.test(formData.email.trim())) {
      toast.error('Vui lòng nhập địa chỉ email hợp lệ (ví dụ: yourname@gmail.com)!');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp!');
      return;
    }

    setSendingOtp(true);
    setOtpError('');
    try {
      const res = await authApi.sendOtp({
        email: formData.email.trim(),
        username: cleanUsername
      });
      toast.success(res.data?.message || 'Mã OTP đã được gửi về Gmail của bạn!');
      setStep(2);
      setCountdown(60);
    } catch (error) {
      const status = error.response?.status;
      if (error.code === 'ERR_NETWORK' || !error.response || status === 404) {
        const res = await register({
          ...formData,
          accountType,
          username: cleanUsername
        });
        if (res.success) {
          if (accountType === 'ENTERPRISE') {
            b2bEcosystemStore.upsertCompanyFromAccount({
              ...formData,
              username: cleanUsername
            });
          }
          toast.success(`Đã tạo tài khoản ${accountType === 'ENTERPRISE' ? 'Doanh nghiệp B2B' : 'Cá nhân'} thành công!`);
          navigate('/', { replace: true });
          return;
        }
      }
      const msg = error.response?.data?.message 
        || (typeof error.response?.data === 'string' && error.response.data.length < 150 ? error.response.data : null)
        || 'Có lỗi xảy ra khi gửi mã OTP.';
      toast.error(msg);
    } finally {
      setSendingOtp(false);
    }
  };

  // Gửi lại mã OTP
  const handleResendOtp = async () => {
    if (countdown > 0 || sendingOtp) return;
    setSendingOtp(true);
    try {
      const res = await authApi.sendOtp({
        email: formData.email.trim(),
        username: formData.username.trim()
      });
      toast.success('Đã gửi lại mã xác thực OTP mới!');
      setCountdown(60);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi gửi lại mã OTP');
    } finally {
      setSendingOtp(false);
    }
  };

  // Bước 2: Xác nhận OTP & Hoàn tất tạo tài khoản
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.replace(/\D/g, '').trim();
    if (cleanOtp.length !== 6) {
      const errMsg = 'Vui lòng nhập đủ 6 chữ số mã xác thực OTP!';
      setOtpError(errMsg);
      toast.error(errMsg);
      return;
    }

    setLoading(true);
    setOtpError('');
    try {
      const submitData = {
        ...formData,
        username: formData.username.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        fullName: formData.fullName.trim(),
        otp: cleanOtp
      };
      delete submitData.confirmPassword;
      await authApi.register(submitData);
      if (accountType === 'ENTERPRISE') {
        b2bEcosystemStore.upsertCompanyFromAccount(submitData);
      }
      toast.success('Đăng ký tài khoản thành công! Đang tự động đăng nhập...');

      // Tự động đăng nhập luôn để khách không phải gõ lại
      try {
        const loginRes = await login({ username: submitData.username, password: formData.password });
        if (loginRes.success) {
          navigate('/');
          return;
        }
      } catch (_) {
        // Fallback chuyển về login nếu cần
      }
      navigate('/login');
    } catch (error) {
      const msg = error.response?.data?.message 
        || (typeof error.response?.data === 'string' && error.response.data.length < 150 ? error.response.data : null)
        || (error.code === 'ERR_NETWORK' || !error.response || error.response?.status >= 500 ? 'Không thể kết nối đến máy chủ Backend.' : 'Có lỗi xảy ra khi xác thực OTP.');
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    switch(passwordStrength) {
      case 0: return '#e0e0e0';
      case 1: return '#ff4d4d';
      case 2: return '#ffa64d';
      case 3: return '#99cc00';
      case 4: return '#33cc33';
      default: return '#e0e0e0';
    }
  };

  const getStrengthText = () => {
    switch(passwordStrength) {
      case 0: return '';
      case 1: return 'Yếu';
      case 2: return 'Trung bình';
      case 3: return 'Khá';
      case 4: return 'Mạnh';
      default: return '';
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <FaPlane size={40} />
          <h1>Du Lịch Việt</h1>
        </div>
        <h2>Bắt đầu hành trình của bạn</h2>
        <p>Đăng ký tài khoản bảo mật bằng mã OTP gửi về Gmail để quản lý tour, nhận ưu đãi hội viên và tích điểm thưởng.</p>
        <div className="auth-features">
          <div className="feature-item"><FaCheckCircle style={{ color: "#0194F3", marginRight: "8px" }} /> Xác thực Gmail qua OTP 6 số bảo mật</div>
          <div className="feature-item"><FaCheckCircle style={{ color: "#0194F3", marginRight: "8px" }} /> Đặt cọc trước 30% giữ chỗ tức thì</div>
          <div className="feature-item"><FaCheckCircle style={{ color: "#0194F3", marginRight: "8px" }} /> Nhận vé điện tử E-Ticket qua Email</div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card register-card">
          <h2>{step === 1 ? 'Tạo Tài Khoản Mới' : 'Xác Thực Gmail (OTP)'}</h2>
          <p className="auth-subtitle">
            {step === 1 
              ? 'Điền thông tin và xác thực tài khoản qua hòm thư Gmail' 
              : `Mã xác thực 6 số đã được gửi đến: ${formData.email}`}
          </p>

          {/* BƯỚC 1: NHẬP THÔNG TIN TÀI KHOẢN */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="register-form">
              {/* Chọn loại tài khoản Cá nhân vs Doanh nghiệp B2B */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => setAccountType('PERSONAL')}
                  style={{
                    padding: '9px 10px', borderRadius: '10px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                    border: accountType === 'PERSONAL' ? '2px solid #0194F3' : '1px solid #e2e8f0',
                    background: accountType === 'PERSONAL' ? '#f0f9ff' : '#fff',
                    color: accountType === 'PERSONAL' ? '#0369a1' : '#475569',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                  }}
                >
                  <FaUser /> Khách Hàng Cá Nhân
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('ENTERPRISE')}
                  style={{
                    padding: '9px 10px', borderRadius: '10px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                    border: accountType === 'ENTERPRISE' ? '2px solid #7e22ce' : '1px solid #e2e8f0',
                    background: accountType === 'ENTERPRISE' ? '#faf5ff' : '#fff',
                    color: accountType === 'ENTERPRISE' ? '#7e22ce' : '#475569',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                  }}
                >
                  <FaBuilding /> Doanh Nghiệp (B2B)
                </button>
              </div>

              {accountType === 'ENTERPRISE' && (
                <>
                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Tên Doanh Nghiệp <span className="text-danger">*</span></label>
                      <div className="input-icon-wrapper">
                        <FaBuilding className="input-icon" />
                        <input type="text" name="companyName" placeholder="VD: Công ty TNHH ABC" value={formData.companyName} onChange={handleChange} required />
                      </div>
                    </div>
                    <div className="form-group half-width">
                      <label>Mã Số Thuế (VAT) <span className="text-danger">*</span></label>
                      <div className="input-icon-wrapper">
                        <FaIdCard className="input-icon" />
                        <input type="text" name="taxCode" placeholder="VD: 0301465890" value={formData.taxCode} onChange={handleChange} required />
                      </div>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group half-width">
                      <label>Phòng ban người đại diện</label>
                      <div className="input-icon-wrapper">
                        <FaUser className="input-icon" />
                        <input type="text" name="department" placeholder="VD: Phòng Hành chính - Nhân sự" value={formData.department} onChange={handleChange} />
                      </div>
                    </div>
                    <div className="form-group half-width">
                      <label>Địa chỉ công ty</label>
                      <div className="input-icon-wrapper">
                        <FaBuilding className="input-icon" />
                        <input type="text" name="address" placeholder="VD: Quận 1, TP. Hồ Chí Minh" value={formData.address} onChange={handleChange} />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="form-row">
                <div className="form-group half-width">
                  <label>Họ và Tên <span className="text-danger">*</span></label>
                  <div className="input-icon-wrapper">
                    <FaIdCard className="input-icon" />
                    <input type="text" name="fullName" placeholder="VD: Nguyễn Văn A" value={formData.fullName} onChange={handleChange} required />
                  </div>
                </div>
                <div className="form-group half-width">
                  <label>Số điện thoại <span className="text-danger">*</span></label>
                  <div className="input-icon-wrapper">
                    <FaPhone className="input-icon" />
                    <input type="tel" name="phone" placeholder="VD: 0987654321" value={formData.phone} onChange={handleChange} required />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Email Gmail <span className="text-danger">*</span></label>
                <div className="input-icon-wrapper">
                  <FaEnvelope className="input-icon" />
                  <input type="email" name="email" placeholder="VD: nguyenvan@gmail.com" value={formData.email} onChange={handleChange} required />
                </div>
                <small style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Hệ thống sẽ gửi mã OTP 6 số về Gmail này để xác thực quyền sở hữu.
                </small>
              </div>

              <div className="form-group">
                <label>Tên đăng nhập <span className="text-danger">*</span></label>
                <div className="input-icon-wrapper">
                  <FaUser className="input-icon" />
                  <input type="text" name="username" placeholder="Nhập tên đăng nhập" value={formData.username} onChange={handleChange} required minLength="4" />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group half-width">
                  <label>Mật khẩu <span className="text-danger">*</span></label>
                  <div className="input-icon-wrapper">
                    <FaLock className="input-icon" />
                    <input type={showPassword ? "text" : "password"} name="password" placeholder="Từ 6 ký tự trở lên" value={formData.password} onChange={handleChange} minLength="6" required />
                    <div className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </div>
                  </div>
                  {formData.password.length > 0 && (
                    <div className="password-strength-container mt-1">
                      <div className="strength-bar-bg" style={{height: '4px', background: '#e0e0e0', borderRadius: '2px', overflow: 'hidden', marginTop: '5px'}}>
                        <div className="strength-bar" style={{height: '100%', width: `${(passwordStrength/4)*100}%`, backgroundColor: getStrengthColor(), transition: 'all 0.3s'}}></div>
                      </div>
                      <small style={{color: getStrengthColor(), fontWeight: 'bold', fontSize: '11px'}}>{getStrengthText()}</small>
                    </div>
                  )}
                </div>
                <div className="form-group half-width">
                  <label>Xác nhận mật khẩu <span className="text-danger">*</span></label>
                  <div className="input-icon-wrapper">
                    <FaLock className="input-icon" />
                    <input 
                      type={showConfirmPassword ? "text" : "password"} 
                      name="confirmPassword" 
                      placeholder="Nhập lại mật khẩu" 
                      value={formData.confirmPassword} 
                      onChange={handleChange} 
                      minLength="6" 
                      required 
                    />
                    <div 
                      className="password-toggle" 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      title={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      role="button"
                      tabIndex={0}
                      aria-label="Hiện/ẩn mật khẩu xác nhận"
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </div>
                  </div>
                  {formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword && (
                    <small className="text-danger" style={{fontSize: '11px'}}>Mật khẩu xác nhận không khớp</small>
                  )}
                </div>
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary btn-block mt-3" 
                disabled={sendingOtp || (formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword)}
              >
                {sendingOtp ? "Đang gửi mã OTP..." : "Nhận Mã OTP Qua Gmail →"}
              </button>

              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', textAlign: 'center' }}>
                  Hoặc đăng ký nhanh ({accountType === 'ENTERPRISE' ? 'Doanh nghiệp B2B' : 'Cá nhân'}) qua:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    disabled={Boolean(socialLoading)}
                    onClick={async () => {
                      setSocialLoading('google');
                      try {
                        const res = await socialLogin('google', accountType);
                        if (res.success) {
                          toast.success(`Đã đăng ký & đăng nhập Google (${accountType === 'ENTERPRISE' ? 'B2B' : 'Cá nhân'})!`);
                          navigate('/', { replace: true });
                        } else {
                          toast.error(res.error);
                        }
                      } finally {
                        setSocialLoading(null);
                      }
                    }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: '0.84rem', cursor: socialLoading ? 'wait' : 'pointer', opacity: socialLoading && socialLoading !== 'google' ? 0.6 : 1 }}
                  >
                    <FaGoogle style={{ color: '#ea4335' }} /> {socialLoading === 'google' ? 'Đang kết nối...' : 'Google'}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(socialLoading)}
                    onClick={async () => {
                      setSocialLoading('facebook');
                      try {
                        const res = await socialLogin('facebook', accountType);
                        if (res.success) {
                          toast.success(`Đã đăng ký & đăng nhập Facebook (${accountType === 'ENTERPRISE' ? 'B2B' : 'Cá nhân'})!`);
                          navigate('/', { replace: true });
                        } else {
                          toast.error(res.error);
                        }
                      } finally {
                        setSocialLoading(null);
                      }
                    }}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '8px', border: '1px solid #1877f2', background: '#1877f2', color: '#fff', fontWeight: 700, fontSize: '0.84rem', cursor: socialLoading ? 'wait' : 'pointer', opacity: socialLoading && socialLoading !== 'facebook' ? 0.6 : 1 }}
                  >
                    <FaFacebookF /> {socialLoading === 'facebook' ? 'Đang kết nối...' : 'Facebook'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* BƯỚC 2: NHẬP MÃ XÁC THỰC OTP GỬI VỀ GMAIL */}
          {step === 2 && (
            <form onSubmit={handleVerifyAndRegister} className="otp-verification-form">
              <div className="otp-verification-box">
                <FaShieldAlt style={{ fontSize: '2rem', color: '#0284c7', marginBottom: '10px' }} />
                <p style={{ fontSize: '0.9rem', color: '#334155', margin: 0 }}>
                  Vui lòng kiểm tra hộp thư đến (hoặc thư mục Quảng cáo/Spam) của Gmail:
                </p>
                <div className="otp-target-email">{formData.email}</div>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={6}
                  className="otp-input-field"
                  placeholder="------"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (otpError) setOtpError('');
                  }}
                  autoFocus
                  required
                />

                {otpError && (
                  <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.84rem', fontWeight: 600 }}>
                    {otpError}
                  </div>
                )}

                <div className="otp-countdown-wrap">
                  {countdown > 0 ? (
                    <span>Gửi lại mã sau <strong>{countdown}s</strong></span>
                  ) : (
                    <span>
                      Chưa nhận được mã? 
                      <button 
                        type="button" 
                        className="btn-resend-otp" 
                        onClick={handleResendOtp}
                        disabled={sendingOtp}
                      >
                        {sendingOtp ? "Đang gửi..." : "Gửi lại mã ngay"}
                      </button>
                    </span>
                  )}
                </div>

              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block" 
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Đang xác thực tài khoản..." : "Xác Nhận & Hoàn Tất Đăng Ký"}
              </button>

              <button 
                type="button" 
                className="btn btn-outline btn-block mt-2" 
                onClick={() => setStep(1)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <FaArrowLeft /> Quay lại sửa thông tin
              </button>
            </form>
          )}
          
          <div className="auth-footer mt-4 text-center">
            <span style={{color: '#666'}}>Đã có tài khoản?</span> 
            <Link to="/login" className="auth-link ml-2" style={{fontWeight: 'bold', color: '#0194F3'}}>Đăng nhập ngay</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

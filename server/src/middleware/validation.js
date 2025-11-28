// Validate password theo chuẩn bảo mật
export const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('Mật khẩu phải có ít nhất 8 ký tự');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 chữ hoa');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 chữ thường');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 chữ số');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Mật khẩu phải có ít nhất 1 ký tự đặc biệt');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// Middleware kiểm tra password
export const checkPasswordStrength = (req, res, next) => {
  const { password } = req.body;
  
  if (!password) {
    return next();
  }
  
  const validation = validatePassword(password);
  
  if (!validation.valid) {
    return res.status(400).json({
      error: 'Mật khẩu không đủ mạnh',
      details: validation.errors
    });
  }
  
  next();
};

// Validate dữ liệu cá nhân (GDPR/Nghị định 13)
export const validatePersonalData = (req, res, next) => {
  const { parent_phone, address } = req.body;
  
  // Validate số điện thoại Việt Nam
  if (parent_phone && !/^(0|\+84)[0-9]{9,10}$/.test(parent_phone)) {
    return res.status(400).json({
      error: 'Số điện thoại không hợp lệ'
    });
  }
  
  next();
};

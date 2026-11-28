import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../state/auth_provider.dart';
import 'otp_screen.dart';

class CustomerMobileAuthScreen extends StatefulWidget {
  final Function(String screenKey)? onNavigate;

  const CustomerMobileAuthScreen({super.key, this.onNavigate});

  @override
  State<CustomerMobileAuthScreen> createState() => _CustomerMobileAuthScreenState();
}

class _CustomerMobileAuthScreenState extends State<CustomerMobileAuthScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  // Login controllers (EMPTY by default so returning users don't have to erase demo text)
  final TextEditingController _loginIdentifierController = TextEditingController();
  final TextEditingController _loginPasswordController = TextEditingController();
  bool _obscureLoginPassword = true;

  // Registration controllers
  final TextEditingController _regNameController = TextEditingController();
  final TextEditingController _regPhoneController = TextEditingController();
  final TextEditingController _regEmailController = TextEditingController();
  final TextEditingController _regPasswordController = TextEditingController();
  bool _obscureRegPassword = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _loginIdentifierController.dispose();
    _loginPasswordController.dispose();
    _regNameController.dispose();
    _regPhoneController.dispose();
    _regEmailController.dispose();
    _regPasswordController.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final identifier = _loginIdentifierController.text.trim();
    final password = _loginPasswordController.text;

    if (identifier.isEmpty) {
      _showSnack('Please enter your email or mobile number', isError: true);
      return;
    }

    if (password.isEmpty) {
      _showSnack('Please enter your password', isError: true);
      return;
    }

    final success = await authProv.customerLogin(identifier, password);
    if (success && mounted) {
      widget.onNavigate?.call('customer');
    } else if (mounted) {
      String err = authProv.errorMessage ?? 'Login failed. Please verify your credentials.';
      if (err.contains('SocketException') ||
          err.contains('Connection refused') ||
          err.contains('NetworkException') ||
          err.contains('Failed host lookup') ||
          err.contains('Cleartext')) {
        err = 'Cannot connect to server. Please ensure the backend is running on http://localhost:5000 and MongoDB is active.';
      }
      _showSnack(err, isError: true);
    }
  }

  Future<void> _handleStartRegistration() async {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final name = _regNameController.text.trim();
    final phone = _regPhoneController.text.trim();
    final email = _regEmailController.text.trim();
    final password = _regPasswordController.text;

    if (name.isEmpty) {
      _showSnack('Please enter your full name', isError: true);
      return;
    }
    if (phone.isEmpty || phone.length < 8) {
      _showSnack('Please enter a valid mobile number', isError: true);
      return;
    }
    if (email.isEmpty || !email.contains('@') || !email.contains('.')) {
      _showSnack('Please enter a valid email address', isError: true);
      return;
    }
    if (password.isEmpty || password.length < 6) {
      _showSnack('Password must be at least 6 characters', isError: true);
      return;
    }

    final res = await authProv.customerRegister(
      name: name,
      email: email,
      phone: phone,
      password: password,
    );

    if (!mounted) return;

    if (res['requiresOtp'] == true || res['requiresOtp'] == 'true' || (res['success'] == true && res['token'] == null)) {
      _showSnack('Verification code sent to $email', isError: false);
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => OtpScreen(
            email: email,
            name: name,
            phone: phone,
            password: password,
            onVerified: () {
              widget.onNavigate?.call('customer');
            },
          ),
        ),
      );
    } else if (res['token'] != null) {
      _showSnack('Registration successful! Welcome to Premvati.', isError: false);
      widget.onNavigate?.call('customer');
    } else if (res['error'] != null) {
      String errorMsg = res['error'].toString();
      if (errorMsg.contains('SocketException') ||
          errorMsg.contains('Connection refused') ||
          errorMsg.contains('NetworkException') ||
          errorMsg.contains('Failed host lookup') ||
          errorMsg.contains('Cleartext')) {
        errorMsg = 'Cannot connect to server. Please ensure the backend is running on http://localhost:5000 and MongoDB is active.';
      }
      _showSnack(errorMsg, isError: true);
      if (errorMsg.contains('already registered') || errorMsg.contains('already exists')) {
        _loginIdentifierController.text = email;
        _tabController.animateTo(0);
      }
    }
  }

  Future<void> _handleDemoLogin() async {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final success = await authProv.demoCustomerLogin();
    if (success && mounted) {
      widget.onNavigate?.call('customer');
    } else if (mounted && authProv.errorMessage != null) {
      _showSnack(authProv.errorMessage!, isError: true);
    }
  }

  void _showSnack(String msg, {bool isError = true}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            Icon(isError ? Icons.error_outline : Icons.check_circle_outline, color: Colors.white, size: 20),
            const SizedBox(width: 10),
            Expanded(child: Text(msg, style: const TextStyle(fontWeight: FontWeight.w600))),
          ],
        ),
        backgroundColor: isError ? const Color(0xFFC62828) : AppColors.pureVegGreen,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.all(16),
      ),
    );
  }

  void _showForgotPasswordSheet() {
    final emailCtrl = TextEditingController(text: _loginIdentifierController.text);
    final otpCtrl = TextEditingController();
    final newPassCtrl = TextEditingController();
    bool otpSent = false;
    bool isSubmitting = false;
    String? errorText;
    String? successText;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            return Container(
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
              ),
              padding: EdgeInsets.only(
                left: 24,
                right: 24,
                top: 24,
                bottom: MediaQuery.of(context).viewInsets.bottom + 24,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(color: Colors.grey.shade300, borderRadius: BorderRadius.circular(2)),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Reset Password',
                          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                        ),
                        IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () => Navigator.pop(ctx),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      otpSent
                          ? 'Enter the 6-digit verification code sent to your email and your new password.'
                          : 'Enter your registered email address to receive a 6-digit verification code.',
                      style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                    ),
                    const SizedBox(height: 16),
                    if (errorText != null) ...[
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(10)),
                        child: Text(errorText!, style: TextStyle(color: Colors.red.shade800, fontSize: 12)),
                      ),
                      const SizedBox(height: 12),
                    ],
                    if (successText != null) ...[
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(10)),
                        child: Text(successText!, style: TextStyle(color: Colors.green.shade800, fontSize: 12)),
                      ),
                      const SizedBox(height: 12),
                    ],
                    TextField(
                      controller: emailCtrl,
                      enabled: !otpSent,
                      keyboardType: TextInputType.emailAddress,
                      decoration: InputDecoration(
                        labelText: 'Email Address',
                        hintText: 'e.g. name@example.com',
                        prefixIcon: const Icon(Icons.email_outlined, color: AppColors.primary),
                        filled: true,
                        fillColor: const Color(0xFFFAF7F2),
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.grey.shade300)),
                      ),
                    ),
                    if (otpSent) ...[
                      const SizedBox(height: 12),
                      TextField(
                        controller: otpCtrl,
                        keyboardType: TextInputType.number,
                        maxLength: 6,
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 22, letterSpacing: 8, fontWeight: FontWeight.bold, color: AppColors.primary),
                        decoration: InputDecoration(
                          labelText: '6-Digit OTP Code',
                          hintText: '• • • • • •',
                          counterText: '',
                          prefixIcon: const Icon(Icons.pin, color: AppColors.primary),
                          filled: true,
                          fillColor: const Color(0xFFFAF7F2),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.grey.shade300)),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: newPassCtrl,
                        obscureText: true,
                        decoration: InputDecoration(
                          labelText: 'New Password (min 6 chars)',
                          prefixIcon: const Icon(Icons.lock_reset, color: AppColors.primary),
                          filled: true,
                          fillColor: const Color(0xFFFAF7F2),
                          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.grey.shade300)),
                        ),
                      ),
                    ],
                    const SizedBox(height: 20),
                    SizedBox(
                      height: 48,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primary,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        onPressed: isSubmitting
                            ? null
                            : () async {
                                final authProv = Provider.of<AuthProvider>(context, listen: false);
                                final email = emailCtrl.text.trim();

                                if (email.isEmpty || !email.contains('@')) {
                                  setSheetState(() => errorText = 'Please enter a valid email address');
                                  return;
                                }

                                if (!otpSent) {
                                  setSheetState(() {
                                    isSubmitting = true;
                                    errorText = null;
                                  });
                                  final ok = await authProv.forgotPassword(email);
                                  setSheetState(() {
                                    isSubmitting = false;
                                    if (ok) {
                                      otpSent = true;
                                      successText = '6-Digit OTP code sent to your email!';
                                    } else {
                                      errorText = authProv.errorMessage ?? 'Failed to send OTP code';
                                    }
                                  });
                                } else {
                                  final otp = otpCtrl.text.trim();
                                  final newPass = newPassCtrl.text;
                                  if (otp.length != 6) {
                                    setSheetState(() => errorText = 'Enter full 6-digit OTP code');
                                    return;
                                  }
                                  if (newPass.length < 6) {
                                    setSheetState(() => errorText = 'Password must be at least 6 characters');
                                    return;
                                  }
                                  setSheetState(() {
                                    isSubmitting = true;
                                    errorText = null;
                                  });
                                  final ok = await authProv.resetPasswordWithOtp(email, otp, newPass);
                                  if (ok && mounted) {
                                    if (ctx.mounted) Navigator.pop(ctx);
                                    _showSnack('Password updated successfully! Please sign in.', isError: false);
                                    setState(() {
                                      _loginPasswordController.text = newPass;
                                    });
                                  } else {
                                    setSheetState(() {
                                      isSubmitting = false;
                                      errorText = authProv.errorMessage ?? 'Password reset failed';
                                    });
                                  }
                                }
                              },
                        child: isSubmitting
                            ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                            : Text(otpSent ? 'Reset Password' : 'Send 6-Digit OTP Code', style: const TextStyle(fontWeight: FontWeight.bold)),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0xFFFFF9F3),
              Color(0xFFFBF4ED),
              Color(0xFFF3ECE4),
            ],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 16),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Brand Logo with Golden Halo Ring
                    Center(
                      child: Container(
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: const LinearGradient(
                            colors: [Color(0xFFD4AF37), Color(0xFF8B1E0F)],
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: AppColors.primary.withOpacity(0.18),
                              blurRadius: 20,
                              offset: const Offset(0, 8),
                            ),
                          ],
                        ),
                        child: Container(
                          padding: const EdgeInsets.all(12),
                          decoration: const BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                          ),
                          child: ClipOval(
                            child: Image.asset(
                              'assets/images/premvati_logo.png',
                              height: 64,
                              width: 64,
                              fit: BoxFit.contain,
                              errorBuilder: (_, __, ___) => const Icon(
                                Icons.restaurant_menu_rounded,
                                color: AppColors.primary,
                                size: 40,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),

                    // App Title & Sattvic Badge
                    const Center(
                      child: Text(
                        'PREMVATI',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 2.5,
                          color: Color(0xFF3E1308),
                        ),
                      ),
                    ),
                    const SizedBox(height: 6),
                    Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFFE8F5E9),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFFA5D6A7)),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.eco, size: 14, color: AppColors.pureVegGreen),
                            SizedBox(width: 6),
                            Text(
                              'PURE VEG & FARALI DINING',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w800,
                                color: AppColors.pureVegGreen,
                                letterSpacing: 0.8,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 20),

                    // Main Interactive Card
                    Container(
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(color: const Color(0xFFF1EAE2)),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x0E8B1E0F),
                            blurRadius: 28,
                            offset: Offset(0, 10),
                          ),
                          BoxShadow(
                            color: Color(0x06000000),
                            blurRadius: 10,
                            offset: Offset(0, 2),
                          ),
                        ],
                      ),
                      padding: const EdgeInsets.all(22),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          // Tab Selector: Sign In vs Register (Clean, no redundant 'customer' word)
                          Container(
                                  decoration: BoxDecoration(
                                    color: const Color(0xFFF4ECE4),
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  padding: const EdgeInsets.all(4),
                                  child: TabBar(
                                    controller: _tabController,
                                    indicator: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(10),
                                      boxShadow: const [
                                        BoxShadow(color: Color(0x10000000), blurRadius: 6, offset: Offset(0, 2)),
                                      ],
                                    ),
                                    labelColor: AppColors.primary,
                                    unselectedLabelColor: const Color(0xFF8A7E72),
                                    labelStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                    unselectedLabelStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                                    indicatorSize: TabBarIndicatorSize.tab,
                                    tabs: const [
                                      Tab(
                                        child: Row(
                                          mainAxisAlignment: MainAxisAlignment.center,
                                          children: [
                                            Icon(Icons.login_rounded, size: 16),
                                            SizedBox(width: 6),
                                            Text('Sign In'),
                                          ],
                                        ),
                                      ),
                                      Tab(
                                        child: Row(
                                          mainAxisAlignment: MainAxisAlignment.center,
                                          children: [
                                            Icon(Icons.person_add_alt_1_rounded, size: 16),
                                            SizedBox(width: 6),
                                            Text('Register'),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 18),

                                // Tab Views
                                SizedBox(
                                  height: _tabController.index == 1 ? 385 : 275,
                                  child: TabBarView(
                                    controller: _tabController,
                                    children: [
                                      _buildSignInTab(authProv),
                                      _buildRegisterTab(authProv),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),

                    const SizedBox(height: 16),

                    // Quick Demo Sign In Button
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: const Color(0xFF8B1E0F),
                        backgroundColor: Colors.white.withOpacity(0.85),
                        side: const BorderSide(color: Color(0xFFE0C9B6), width: 1.2),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        minimumSize: const Size(double.infinity, 48),
                        elevation: 0,
                      ),
                      icon: const Icon(Icons.bolt, color: Colors.amber, size: 22),
                      label: const Text(
                        'Instant Demo Sign In',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, letterSpacing: 0.3),
                      ),
                      onPressed: authProv.isLoading ? null : _handleDemoLogin,
                    ),

                    const SizedBox(height: 12),
                    const Center(
                      child: Text(
                        'BAPS Swaminarayan Sanstha • Sattvic Hospitality',
                        style: TextStyle(fontSize: 11, color: Color(0xFF9E8D7F), fontWeight: FontWeight.w500),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // TAB 1: SIGN IN (Inputs are EMPTY by default; hintText used as placeholders)
  // ===========================================================================
  Widget _buildSignInTab(AuthProvider authProv) {
    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 4),

          // Email / Phone Field with Placeholder
          TextField(
            controller: _loginIdentifierController,
            keyboardType: TextInputType.emailAddress,
            decoration: InputDecoration(
              labelText: 'Email or Mobile Number',
              hintText: 'customer@premvati.com', // Placeholder hint
              prefixIcon: const Icon(Icons.person_outline_rounded, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.grey.shade300)),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
            ),
          ),
          const SizedBox(height: 12),

          // Password Field with Placeholder
          TextField(
            controller: _loginPasswordController,
            obscureText: _obscureLoginPassword,
            decoration: InputDecoration(
              labelText: 'Password',
              hintText: '••••••••••••', // Placeholder hint
              prefixIcon: const Icon(Icons.lock_outline_rounded, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: Colors.grey.shade300)),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
              suffixIcon: IconButton(
                icon: Icon(_obscureLoginPassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, color: Colors.grey.shade600),
                onPressed: () => setState(() => _obscureLoginPassword = !_obscureLoginPassword),
              ),
            ),
            onSubmitted: (_) => _handleLogin(),
          ),

          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: _showForgotPasswordSheet,
              child: const Text(
                'Forgot Password?',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.primary),
              ),
            ),
          ),
          const SizedBox(height: 6),

          // Sign In Action Button
          Container(
            height: 48,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF8B1E0F), Color(0xFFBF2A18)],
              ),
              borderRadius: BorderRadius.circular(14),
              boxShadow: const [
                BoxShadow(color: Color(0x288B1E0F), blurRadius: 10, offset: Offset(0, 4)),
              ],
            ),
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.transparent,
                shadowColor: Colors.transparent,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: authProv.isLoading ? null : _handleLogin,
              child: authProv.isLoading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.login_rounded, size: 18, color: Colors.white),
                        SizedBox(width: 8),
                        Text(
                          'Sign In',
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 2: REGISTER (Full Name, Mobile no, Email address, Password)
  // ===========================================================================
  Widget _buildRegisterTab(AuthProvider authProv) {
    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 2),

          // 1. Full Name
          TextField(
            controller: _regNameController,
            decoration: InputDecoration(
              labelText: 'Full Name *',
              hintText: 'e.g. Ramesh Patel',
              prefixIcon: const Icon(Icons.person_rounded, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              isDense: true,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
            ),
          ),
          const SizedBox(height: 10),

          // 2. Mobile Number
          TextField(
            controller: _regPhoneController,
            keyboardType: TextInputType.phone,
            decoration: InputDecoration(
              labelText: 'Mobile Phone Number *',
              hintText: 'e.g. 9898012345',
              prefixIcon: const Icon(Icons.phone_rounded, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              isDense: true,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
            ),
          ),
          const SizedBox(height: 10),

          // 3. Email Address
          TextField(
            controller: _regEmailController,
            keyboardType: TextInputType.emailAddress,
            decoration: InputDecoration(
              labelText: 'Email Address *',
              hintText: 'e.g. ramesh@example.com',
              prefixIcon: const Icon(Icons.email_outlined, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              isDense: true,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
            ),
          ),
          const SizedBox(height: 10),

          // 4. Password
          TextField(
            controller: _regPasswordController,
            obscureText: _obscureRegPassword,
            decoration: InputDecoration(
              labelText: 'Password (min 6 characters) *',
              hintText: '••••••••••••',
              prefixIcon: const Icon(Icons.lock_outline_rounded, color: AppColors.primary),
              filled: true,
              fillColor: const Color(0xFFFAF7F2),
              isDense: true,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: Color(0xFFEADFD4))),
              focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 2)),
              suffixIcon: IconButton(
                icon: Icon(_obscureRegPassword ? Icons.visibility_off_outlined : Icons.visibility_outlined, color: Colors.grey.shade600),
                onPressed: () => setState(() => _obscureRegPassword = !_obscureRegPassword),
              ),
            ),
          ),
          const SizedBox(height: 14),

          // Verify Email & Register Button
          Container(
            height: 48,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF8B1E0F), Color(0xFFBF2A18)],
              ),
              borderRadius: BorderRadius.circular(14),
              boxShadow: const [
                BoxShadow(color: Color(0x288B1E0F), blurRadius: 10, offset: Offset(0, 4)),
              ],
            ),
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.transparent,
                shadowColor: Colors.transparent,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: authProv.isLoading ? null : _handleStartRegistration,
              child: authProv.isLoading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.mark_email_read_outlined, size: 18, color: Colors.white),
                        SizedBox(width: 8),
                        Text(
                          'Verify Email & Register',
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white),
                        ),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

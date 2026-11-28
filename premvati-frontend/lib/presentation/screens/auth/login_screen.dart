import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../state/auth_provider.dart';
import 'otp_screen.dart';

class LoginScreen extends StatefulWidget {
  final Function(String screenKey)? onNavigate;

  const LoginScreen({super.key, this.onNavigate});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool _isStaffMode = false;
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _fillPreset(String email, String password) {
    setState(() {
      _emailController.text = email;
      _passwordController.text = password;
      _isStaffMode = password.isNotEmpty;
    });
  }

  Future<void> _handleAction() async {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final email = _emailController.text.trim();

    if (email.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your email address')),
      );
      return;
    }

    if (_isStaffMode) {
      final password = _passwordController.text;
      if (password.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please enter your staff password')),
        );
        return;
      }

      final success = await authProv.staffLogin(email, password);
      if (success && mounted) {
        if (authProv.isSuperAdmin) {
          widget.onNavigate?.call('admin');
        } else if (authProv.isCashier) {
          widget.onNavigate?.call('cashier');
        } else if (authProv.isChef) {
          widget.onNavigate?.call('chef');
        } else {
          widget.onNavigate?.call('customer');
        }
      } else if (mounted && authProv.errorMessage != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(authProv.errorMessage!), backgroundColor: Colors.red),
        );
      }
    } else {
      // Customer OTP
      final success = await authProv.sendOtp(email);
      if (success && mounted) {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => OtpScreen(
              email: email,
              onVerified: () => widget.onNavigate?.call('customer'),
            ),
          ),
        );
      } else if (mounted && authProv.errorMessage != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(authProv.errorMessage!), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: const Text('Premvati Sign In'),
        elevation: 0,
        actions: [
          TextButton.icon(
            onPressed: () {
              setState(() {
                _isStaffMode = !_isStaffMode;
              });
            },
            icon: Icon(_isStaffMode ? Icons.person : Icons.badge_outlined, size: 18),
            label: Text(_isStaffMode ? 'Customer Login' : 'Staff Portal'),
          ),
        ],
      ),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Brand Header
                Center(
                  child: Container(
                    width: 72,
                    height: 72,
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.08),
                          blurRadius: 10,
                          offset: const Offset(0, 3),
                        ),
                      ],
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(14),
                      child: Image.asset(
                        'assets/images/premvati_logo.png',
                        fit: BoxFit.contain,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Welcome to Premvati',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                ),
                const SizedBox(height: 4),
                Text(
                  _isStaffMode
                      ? 'Enterprise Staff & Management Authentication'
                      : 'Pure Sattvic Dining • Enter email to receive secure 6-digit OTP',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                ),
                const SizedBox(height: 28),

                // Form fields
                TextField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Email Address',
                    prefixIcon: Icon(Icons.email_outlined, color: AppColors.primary),
                    hintText: 'e.g. customer@premvati.com',
                  ),
                ),
                if (_isStaffMode) ...[
                  const SizedBox(height: 16),
                  TextField(
                    controller: _passwordController,
                    obscureText: _obscurePassword,
                    decoration: InputDecoration(
                      labelText: 'Staff Password',
                      prefixIcon: const Icon(Icons.lock_outline, color: AppColors.primary),
                      suffixIcon: IconButton(
                        icon: Icon(_obscurePassword ? Icons.visibility_off : Icons.visibility),
                        onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 24),

                // Action button
                SizedBox(
                  height: 48,
                  child: ElevatedButton(
                    onPressed: authProv.isLoading ? null : _handleAction,
                    child: authProv.isLoading
                        ? const SizedBox(
                            width: 22,
                            height: 22,
                            child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                          )
                        : Text(_isStaffMode ? 'Sign In as Staff' : 'Send One-Time Passcode (OTP)'),
                  ),
                ),

                const SizedBox(height: 32),
                const Divider(),
                const SizedBox(height: 12),
                const Text(
                  'Quick Demo Auto-Fill Shortcuts:',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.grey),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ActionChip(
                      avatar: const Icon(Icons.person, size: 14),
                      label: const Text('Customer', style: TextStyle(fontSize: 11)),
                      onPressed: () => _fillPreset('customer@premvati.com', ''),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.point_of_sale, size: 14),
                      label: const Text('Cashier (SG)', style: TextStyle(fontSize: 11)),
                      onPressed: () => _fillPreset('cashier.sg@premvati.com', 'Cashier@123'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.soup_kitchen, size: 14),
                      label: const Text('Chef (SG)', style: TextStyle(fontSize: 11)),
                      onPressed: () => _fillPreset('chef.sg@premvati.com', 'Chef@123'),
                    ),
                    ActionChip(
                      avatar: const Icon(Icons.admin_panel_settings, size: 14),
                      label: const Text('Super Admin', style: TextStyle(fontSize: 11)),
                      onPressed: () => _fillPreset('admin@premvati.com', 'Admin@123'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../state/auth_provider.dart';

class WebStaffLoginScreen extends StatefulWidget {
  final Function(String screenKey)? onNavigate;

  const WebStaffLoginScreen({super.key, this.onNavigate});

  @override
  State<WebStaffLoginScreen> createState() => _WebStaffLoginScreenState();
}

class _WebStaffLoginScreenState extends State<WebStaffLoginScreen> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  bool _obscurePassword = true;
  @override
  void initState() {
    super.initState();
  }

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
    });
  }

  Future<void> _handleStaffLogin() async {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final email = _emailController.text.trim();
    final password = _passwordController.text;

    if (email.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your staff email address')),
      );
      return;
    }

    if (password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your staff password')),
      );
      return;
    }

    final success = await authProv.staffLogin(email, password);

    if (!mounted) return;

    if (success) {
      final user = authProv.currentUser;
      if (user?.role == AppConstants.roleCustomer) {
        _showCustomerBlockDialog();
        return;
      }

      if (authProv.isSuperAdmin) {
        widget.onNavigate?.call('admin');
      } else if (authProv.isCashier) {
        widget.onNavigate?.call('cashier');
      } else if (authProv.isChef) {
        widget.onNavigate?.call('chef');
      } else {
        widget.onNavigate?.call('admin');
      }
    } else {
      final err = authProv.errorMessage ?? 'Authentication failed.';
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(err),
          backgroundColor: Colors.red.shade700,
          behavior: SnackBarBehavior.floating,
        ),
      );
    }
  }

  void _showCustomerBlockDialog() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Row(
          children: [
            Icon(Icons.block, color: Colors.red, size: 28),
            SizedBox(width: 10),
            Expanded(
              child: Text(
                'Customer Web Login Restricted',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Customer accounts CANNOT log in to the Web Portal.',
              style: TextStyle(fontWeight: FontWeight.bold, color: Colors.red),
            ),
            SizedBox(height: 8),
            Text(
              'Customer food ordering, table reservations, and live order tracking are exclusively provided on the Premvati Mobile Application.\n\nThis Web Portal is strictly restricted to Restaurant Staff (Super Admin, Cashier, Chef).',
              style: TextStyle(fontSize: 13, height: 1.4),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary),
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Understood'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);
    final isDesktop = MediaQuery.of(context).size.width >= 900;

    return Scaffold(
      backgroundColor: const Color(0xFFF4F6F9),
      body: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Container(
            constraints: BoxConstraints(maxWidth: isDesktop ? 960 : 480),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              boxShadow: const [
                BoxShadow(
                  color: Color(0x12000000),
                  blurRadius: 28,
                  offset: Offset(0, 10),
                ),
              ],
            ),
            clipBehavior: Clip.antiAlias,
            child: isDesktop ? _buildTwoColumnLayout(authProv) : _buildSingleColumnLayout(authProv),
          ),
        ),
      ),
    );
  }

  Widget _buildTwoColumnLayout(AuthProvider authProv) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Left brand panel
          Expanded(
            flex: 5,
            child: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF8B1E0F), Color(0xFF5D1208)],
                ),
              ),
              padding: const EdgeInsets.all(40),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 72,
                        height: 72,
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.2),
                              blurRadius: 12,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Image.asset(
                            'assets/images/premvati_logo.png',
                            fit: BoxFit.contain,
                          ),
                        ),
                      ),
                      const SizedBox(height: 24),
                      const Text(
                        'PREMVATI',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 32,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 2,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Enterprise Restaurant Management Portal',
                        style: TextStyle(
                          color: Colors.white70,
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 32),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _buildFeatureItem(Icons.security, 'Role-Based Access Control', 'Dedicated Super Admin, Cashier POS & Chef KDS'),
                      const SizedBox(height: 16),
                      _buildFeatureItem(Icons.sync_alt, 'Real-time WebSocket Layer', 'Instant order dispatch from mobile app to kitchen'),
                      const SizedBox(height: 16),
                      _buildFeatureItem(Icons.analytics, 'Centralized Accounting', 'Multi-branch sales, GST breakdowns & auditing'),
                    ],
                  ),
                  const SizedBox(height: 32),
                  const Text(
                    'BAPS Swaminarayan Sanstha • Pure Sattvic Hospitality',
                    style: TextStyle(color: Colors.white54, fontSize: 11),
                  ),
                ],
              ),
            ),
          ),
          // Right login form panel
          Expanded(
            flex: 6,
            child: Padding(
              padding: const EdgeInsets.all(44),
              child: _buildFormContent(authProv),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSingleColumnLayout(AuthProvider authProv) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(28),
      child: Column(
        children: [
          // Mobile header
          Container(
            width: 68,
            height: 68,
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.12),
                  blurRadius: 8,
                  offset: const Offset(0, 3),
                ),
              ],
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(10),
              child: Image.asset(
                'assets/images/premvati_logo.png',
                fit: BoxFit.contain,
              ),
            ),
          ),
          const SizedBox(height: 12),
          const Text(
            'Premvati Web Portal',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
          ),
          const SizedBox(height: 4),
          const Text(
            'Enterprise Staff & Management Console',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 24),
          _buildFormContent(authProv),
        ],
      ),
    );
  }

  Widget _buildFeatureItem(IconData icon, String title, String desc) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: Colors.amber, size: 20),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
              Text(desc, style: const TextStyle(color: Colors.white70, fontSize: 11)),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildFormContent(AuthProvider authProv) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        const Text(
          'Staff Portal Sign In',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
        ),
        const SizedBox(height: 6),
        const Text(
          'Enter your registered staff email and password. Your assigned console (Super Admin, Cashier POS, or Chef KDS) will launch automatically.',
          style: TextStyle(fontSize: 12, color: AppColors.textSecondary, height: 1.4),
        ),
        const SizedBox(height: 20),

        // Email field
        TextField(
          controller: _emailController,
          keyboardType: TextInputType.emailAddress,
          decoration: const InputDecoration(
            labelText: 'Staff Email Address',
            prefixIcon: Icon(Icons.email_outlined, color: AppColors.primary),
            hintText: 'e.g. admin@premvati.com',
          ),
        ),
        const SizedBox(height: 16),

        // Password field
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
          onSubmitted: (_) => _handleStaffLogin(),
        ),
        const SizedBox(height: 24),

        // Sign In Button
        SizedBox(
          height: 48,
          child: ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: authProv.isLoading ? null : _handleStaffLogin,
            child: authProv.isLoading
                ? const SizedBox(
                    width: 22,
                    height: 22,
                    child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                  )
                : const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.login, size: 18),
                      SizedBox(width: 8),
                      Text(
                        'Sign In to Staff Console',
                        style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
          ),
        ),
        const SizedBox(height: 24),
        const Divider(),
        const SizedBox(height: 12),
        const Text(
          'Quick 1-Click Demo Logins:',
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ActionChip(
              avatar: const Icon(Icons.admin_panel_settings, size: 16, color: AppColors.primary),
              label: const Text('Super Admin', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              tooltip: 'admin@premvati.com (Admin@123)',
              backgroundColor: const Color(0xFFF7F7F7),
              onPressed: () => _fillPreset('admin@premvati.com', 'Admin@123'),
            ),
            ActionChip(
              avatar: const Icon(Icons.point_of_sale, size: 16, color: Colors.blue),
              label: const Text('Cashier (SG)', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              tooltip: 'cashier.sg@premvati.com (Cashier@123)',
              backgroundColor: const Color(0xFFF7F7F7),
              onPressed: () => _fillPreset('cashier.sg@premvati.com', 'Cashier@123'),
            ),
            ActionChip(
              avatar: const Icon(Icons.soup_kitchen, size: 16, color: Colors.orange),
              label: const Text('Chef (SG)', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              tooltip: 'chef.sg@premvati.com (Chef@123)',
              backgroundColor: const Color(0xFFF7F7F7),
              onPressed: () => _fillPreset('chef.sg@premvati.com', 'Chef@123'),
            ),
          ],
        ),
      ],
    );
  }

}

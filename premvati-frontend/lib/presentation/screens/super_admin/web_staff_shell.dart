import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../state/auth_provider.dart';
import '../../state/branch_provider.dart';

class WebStaffShell extends StatelessWidget {
  final String activeKey;
  final Function(String screenKey) onNavigate;
  final Widget child;

  const WebStaffShell({
    super.key,
    required this.activeKey,
    required this.onNavigate,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);
    final branchProv = Provider.of<BranchProvider>(context);
    final user = authProv.currentUser;

    return Scaffold(
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(64),
        child: Container(
          decoration: const BoxDecoration(
            color: Color(0xFF1E2229),
            boxShadow: [
              BoxShadow(color: Color(0x33000000), blurRadius: 10, offset: Offset(0, 2)),
            ],
          ),
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: SafeArea(
            child: Row(
              children: [
                // Brand
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(6),
                        child: Image.asset(
                          'assets/images/premvati_logo.png',
                          fit: BoxFit.contain,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'PREMVATI',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 16,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.5,
                          ),
                        ),
                        Text(
                          _getPortalSubtitle(user?.role),
                          style: const TextStyle(color: Colors.white54, fontSize: 10, fontWeight: FontWeight.w500),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(width: 24),

                // Center dedicated portal badge (No switching between staff portals)
                if (MediaQuery.of(context).size.width >= 900)
                  Expanded(
                    child: Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.06),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: Colors.white12),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(_getPortalIcon(user?.role), size: 16, color: Colors.amber),
                            const SizedBox(width: 8),
                            Text(
                              _getPortalTitle(user?.role),
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                letterSpacing: 0.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  )
                else
                  const Spacer(),

                // Staff identity & Branch info
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    // Active Branch Tag
                    if (branchProv.selectedBranch != null) ...[
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.white24),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.location_on, size: 14, color: Colors.amber),
                            const SizedBox(width: 6),
                            Text(
                              '${user?.branchCity ?? branchProv.selectedBranch!.city} • ${user?.branchName ?? branchProv.selectedBranch!.name}',
                              style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 14),
                    ],

                    // Staff Profile & Password Button
                    InkWell(
                      onTap: () => _showProfileDialog(context, authProv),
                      borderRadius: BorderRadius.circular(8),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.white24),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            CircleAvatar(
                              radius: 12,
                              backgroundColor: AppColors.primary,
                              child: Text(
                                (user?.name.isNotEmpty == true ? user!.name[0] : 'S').toUpperCase(),
                                style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Text(
                                      user?.name ?? 'Staff User',
                                      style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
                                    ),
                                    const SizedBox(width: 4),
                                    const Icon(Icons.edit_note, color: Colors.white70, size: 14),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                _buildRoleTag(user?.role ?? 'STAFF'),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),

                    // Sign Out Button
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.red.shade900.withOpacity(0.4),
                        foregroundColor: Colors.red.shade200,
                        elevation: 0,
                        side: BorderSide(color: Colors.red.shade400.withOpacity(0.5)),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      icon: const Icon(Icons.logout, size: 16),
                      label: const Text('Sign Out', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                      onPressed: () async {
                        await authProv.logout();
                        onNavigate('web_login');
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
      body: child,
    );
  }

  String _getPortalTitle(String? role) {
    switch (role) {
      case AppConstants.roleSuperAdmin:
        return 'SUPER ADMIN CENTRAL PORTAL';
      case AppConstants.roleCashier:
        return 'CASHIER POS BILLING CONSOLE';
      case AppConstants.roleChef:
        return 'CHEF KITCHEN DISPLAY SYSTEM (KDS)';
      default:
        return 'STAFF MANAGEMENT PORTAL';
    }
  }

  String _getPortalSubtitle(String? role) {
    switch (role) {
      case AppConstants.roleSuperAdmin:
        return 'Enterprise Multi-Branch Administration';
      case AppConstants.roleCashier:
        return 'Counter Point-of-Sale & Balancing';
      case AppConstants.roleChef:
        return 'Live Kitchen Order Progression';
      default:
        return 'Staff Management Console';
    }
  }

  IconData _getPortalIcon(String? role) {
    switch (role) {
      case AppConstants.roleSuperAdmin:
        return Icons.admin_panel_settings;
      case AppConstants.roleCashier:
        return Icons.point_of_sale;
      case AppConstants.roleChef:
        return Icons.soup_kitchen;
      default:
        return Icons.restaurant;
    }
  }

  Widget _buildRoleTag(String role) {
    Color bg;
    Color fg;
    String label;

    switch (role) {
      case AppConstants.roleSuperAdmin:
        bg = Colors.purple.shade900.withOpacity(0.5);
        fg = Colors.purple.shade200;
        label = 'SUPER ADMIN';
        break;
      case AppConstants.roleCashier:
        bg = Colors.teal.shade900.withOpacity(0.5);
        fg = Colors.teal.shade200;
        label = 'CASHIER';
        break;
      case AppConstants.roleChef:
        bg = Colors.deepOrange.shade900.withOpacity(0.5);
        fg = Colors.deepOrange.shade200;
        label = 'CHEF';
        break;
      default:
        bg = Colors.grey.shade800;
        fg = Colors.white70;
        label = role;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        label,
        style: TextStyle(color: fg, fontSize: 9, fontWeight: FontWeight.bold, letterSpacing: 0.5),
      ),
    );
  }

  void _showProfileDialog(BuildContext context, AuthProvider authProv) {
    final user = authProv.currentUser;
    final nameCtrl = TextEditingController(text: user?.name ?? '');
    final phoneCtrl = TextEditingController(text: user?.phone ?? '');
    final oldPasswordCtrl = TextEditingController();
    final newPasswordCtrl = TextEditingController();
    final confirmPasswordCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            title: Row(
              children: [
                CircleAvatar(
                  backgroundColor: AppColors.primary,
                  child: const Icon(Icons.person, color: Colors.white),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('My Profile & Security', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    Text(
                      '${user?.email} • ${user?.role}',
                      style: const TextStyle(fontSize: 11, color: Colors.grey),
                    ),
                  ],
                ),
              ],
            ),
            content: SizedBox(
              width: 520,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Account info banner
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.blue.shade50,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.blue.shade200),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.shield_outlined, color: Colors.blue, size: 20),
                          SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Staff profile and security changes take effect immediately across all branch operations.',
                              style: TextStyle(fontSize: 11, color: Color(0xFF0D47A1)),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    // SECTION 1: EDIT PROFILE
                    const Text(
                      '1. Edit Personal Profile',
                      style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Full Name',
                        prefixIcon: Icon(Icons.person_outline),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: phoneCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Mobile Phone Number',
                        prefixIcon: Icon(Icons.phone_outlined),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.pureVegGreen,
                        foregroundColor: Colors.white,
                      ),
                      icon: const Icon(Icons.save, size: 16),
                      label: const Text('Save Profile Changes'),
                      onPressed: () async {
                        final success = await authProv.updateProfile(
                          name: nameCtrl.text.trim(),
                          phone: phoneCtrl.text.trim(),
                        );
                        if (context.mounted) {
                          if (success) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Profile updated successfully!'),
                                backgroundColor: AppColors.pureVegGreen,
                              ),
                            );
                            setDialogState(() {});
                          } else {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(authProv.errorMessage ?? 'Failed to update profile.'),
                                backgroundColor: Colors.red,
                              ),
                            );
                          }
                        }
                      },
                    ),

                    const Divider(height: 36),

                    // SECTION 2: CHANGE PASSWORD
                    const Text(
                      '2. Change Account Password',
                      style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Enter your old password followed by your new password (minimum 6 characters).',
                      style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: oldPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Current Old Password',
                        prefixIcon: Icon(Icons.lock_outline),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: newPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'New Password (min 6 characters)',
                        prefixIcon: Icon(Icons.lock_reset),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: confirmPasswordCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Confirm New Password',
                        prefixIcon: Icon(Icons.check_circle_outline),
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                      ),
                      icon: const Icon(Icons.key, size: 16),
                      label: const Text('Update Password'),
                      onPressed: () async {
                        final oldPass = oldPasswordCtrl.text;
                        final newPass = newPasswordCtrl.text;
                        final confirmPass = confirmPasswordCtrl.text;

                        if (oldPass.isEmpty) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Please enter your current old password.')),
                          );
                          return;
                        }

                        if (newPass.length < 6) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('New password must be at least 6 characters long.')),
                          );
                          return;
                        }

                        if (newPass != confirmPass) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('New passwords do not match. Please verify.')),
                          );
                          return;
                        }

                        final success = await authProv.changePassword(
                          oldPassword: oldPass,
                          newPassword: newPass,
                        );

                        if (context.mounted) {
                          if (success) {
                            oldPasswordCtrl.clear();
                            newPasswordCtrl.clear();
                            confirmPasswordCtrl.clear();
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Password updated successfully! Please remember your new password.'),
                                backgroundColor: AppColors.pureVegGreen,
                              ),
                            );
                            Navigator.pop(ctx);
                          } else {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(authProv.errorMessage ?? 'Failed to update password.'),
                                backgroundColor: Colors.red,
                              ),
                            );
                          }
                        }
                      },
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Close'),
              ),
            ],
          );
        },
      ),
    );
  }
}

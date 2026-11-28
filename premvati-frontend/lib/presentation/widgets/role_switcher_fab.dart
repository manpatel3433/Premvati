import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../state/auth_provider.dart';
import '../state/branch_provider.dart';

class RoleSwitcherFab extends StatelessWidget {
  final Function(String screenKey)? onNavigate;

  const RoleSwitcherFab({super.key, this.onNavigate});

  void _showRoleDialog(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context, listen: false);
    final branchProv = Provider.of<BranchProvider>(context, listen: false);

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return Container(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Premvati System Navigation Dock',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const Text(
                'Switch instantly between application modules for testing and demonstration:',
                style: TextStyle(fontSize: 12, color: Colors.grey),
              ),
              const SizedBox(height: 16),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: AppColors.primaryLight,
                  child: Icon(Icons.phone_android, color: Colors.white),
                ),
                title: const Text('Customer Mobile App'),
                subtitle: const Text('Zomato-style menu, cart, live tracking, table reservation'),
                trailing: authProv.isCustomer ? const Icon(Icons.check_circle, color: Colors.green) : null,
                onTap: () {
                  authProv.switchDemoRole(AppConstants.roleCustomer);
                  Navigator.pop(ctx);
                  onNavigate?.call('customer');
                },
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Colors.teal,
                  child: Icon(Icons.point_of_sale, color: Colors.white),
                ),
                title: const Text('Cashier POS Portal'),
                subtitle: const Text('Walk-in POS counter, Farali toggle switch, daily stats'),
                trailing: authProv.isCashier ? const Icon(Icons.check_circle, color: Colors.green) : null,
                onTap: () {
                  authProv.switchDemoRole(
                    AppConstants.roleCashier,
                    branchId: branchProv.selectedBranch?.id,
                    branchName: branchProv.selectedBranch?.name,
                  );
                  Navigator.pop(ctx);
                  onNavigate?.call('cashier');
                },
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Colors.deepOrange,
                  child: Icon(Icons.soup_kitchen, color: Colors.white),
                ),
                title: const Text('Chef KDS (Kitchen Display System)'),
                subtitle: const Text('FIFO ticket cards, 1-way status progression, 86 out-of-stock toggle'),
                trailing: authProv.isChef ? const Icon(Icons.check_circle, color: Colors.green) : null,
                onTap: () {
                  authProv.switchDemoRole(
                    AppConstants.roleChef,
                    branchId: branchProv.selectedBranch?.id,
                    branchName: branchProv.selectedBranch?.name,
                  );
                  Navigator.pop(ctx);
                  onNavigate?.call('chef');
                },
              ),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Colors.purple,
                  child: Icon(Icons.admin_panel_settings, color: Colors.white),
                ),
                title: const Text('Super Admin Portal'),
                subtitle: const Text('Aggregate financials, multi-branch CRUD, staff assignment, user ban'),
                trailing: authProv.isSuperAdmin ? const Icon(Icons.check_circle, color: Colors.green) : null,
                onTap: () {
                  authProv.switchDemoRole(AppConstants.roleSuperAdmin);
                  Navigator.pop(ctx);
                  onNavigate?.call('admin');
                },
              ),
              const Divider(),
              ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Colors.blueGrey,
                  child: Icon(Icons.login, color: Colors.white),
                ),
                title: const Text('Auth & Staff Login'),
                subtitle: const Text('Sign in with OTP or Staff credentials'),
                onTap: () {
                  Navigator.pop(ctx);
                  onNavigate?.call('auth');
                },
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return FloatingActionButton.extended(
      heroTag: 'role_switcher_fab',
      onPressed: () => _showRoleDialog(context),
      backgroundColor: Colors.black87,
      foregroundColor: Colors.white,
      elevation: 4,
      icon: const Icon(Icons.dashboard_customize, size: 18),
      label: const Text(
        'Switch Portal',
        style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
      ),
    );
  }
}

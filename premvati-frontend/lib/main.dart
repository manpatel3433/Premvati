import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/constants/app_colors.dart';
import 'core/constants/app_constants.dart';
import 'core/theme/app_theme.dart';
import 'core/network/socket_service.dart';
import 'presentation/state/auth_provider.dart';
import 'presentation/state/branch_provider.dart';
import 'presentation/state/menu_provider.dart';
import 'presentation/state/cart_provider.dart';
import 'presentation/state/order_provider.dart';
import 'presentation/state/admin_provider.dart';

import 'presentation/screens/auth/web_staff_login_screen.dart';
import 'presentation/screens/auth/customer_mobile_auth_screen.dart';
import 'presentation/screens/customer/customer_home_screen.dart';
import 'presentation/screens/cashier/cashier_pos_screen.dart';
import 'presentation/screens/chef/chef_kds_screen.dart';
import 'presentation/screens/super_admin/admin_dashboard_screen.dart';
import 'presentation/screens/super_admin/web_staff_shell.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize background real-time socket client
  SocketService().init();

  runApp(const PremvatiApp());
}

class PremvatiApp extends StatelessWidget {
  const PremvatiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()..init()),
        ChangeNotifierProvider(create: (_) => BranchProvider()..init()),
        ChangeNotifierProvider(create: (_) => MenuProvider()),
        ChangeNotifierProvider(create: (_) => CartProvider()),
        ChangeNotifierProvider(create: (_) => OrderProvider()),
        ChangeNotifierProvider(create: (_) => AdminProvider()),
      ],
      child: MaterialApp(
        title: AppConstants.appName,
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        home: const RootScreenRouter(),
      ),
    );
  }
}

class RootScreenRouter extends StatefulWidget {
  const RootScreenRouter({super.key});

  @override
  State<RootScreenRouter> createState() => _RootScreenRouterState();
}

class _RootScreenRouterState extends State<RootScreenRouter> {
  String? _activeScreenKey;

  void _navigateTo(String screenKey) {
    setState(() {
      _activeScreenKey = screenKey;
    });
  }

  @override
  Widget build(BuildContext context) {
    final authProv = Provider.of<AuthProvider>(context);

    // If still restoring initial user session on app startup
    if (!authProv.isInitialized) {
      return Scaffold(
        backgroundColor: Colors.white,
        body: Center(
          child: CircularProgressIndicator(color: AppColors.primary),
        ),
      );
    }

    // =========================================================================
    // 1. WEB PLATFORM: Strictly Staff Portal (Super Admin, Cashier, Chef)
    // =========================================================================
    if (kIsWeb) {
      if (!authProv.isAuthenticated || authProv.isCustomer) {
        return WebStaffLoginScreen(onNavigate: _navigateTo);
      }

      String defaultKey = 'admin';
      if (authProv.isCashier) {
        defaultKey = 'cashier';
      } else if (authProv.isChef) {
        defaultKey = 'chef';
      }
      String staffKey = _activeScreenKey ?? defaultKey;
      if (staffKey == 'web_login' || (!authProv.isSuperAdmin && staffKey == 'admin')) {
        staffKey = defaultKey;
      }

      Widget staffPortal;
      switch (staffKey) {
        case 'cashier':
          staffPortal = CashierPosScreen(onNavigate: _navigateTo);
          break;
        case 'chef':
          staffPortal = ChefKdsScreen(onNavigate: _navigateTo);
          break;
        case 'admin':
        default:
          staffPortal = AdminDashboardScreen(onNavigate: _navigateTo);
          break;
      }

      return WebStaffShell(
        activeKey: staffKey,
        onNavigate: _navigateTo,
        child: staffPortal,
      );
    }

    // =========================================================================
    // 2. MOBILE PLATFORM: Strictly Customer Hospitality & Food Ordering App
    // =========================================================================
    if (!authProv.isAuthenticated) {
      return CustomerMobileAuthScreen(onNavigate: _navigateTo);
    }

    return CustomerHomeScreen(
      onOpenMenuDrawer: () => _navigateTo('customer_profile'),
    );
  }
}

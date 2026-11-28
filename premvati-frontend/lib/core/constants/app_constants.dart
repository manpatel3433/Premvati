import 'package:flutter/foundation.dart';

class AppConstants {
  static const String appName = 'Premvati';
  static const String appTagline = 'Pure Sattvic & Farali Dining Experience';

  // Base API configuration
  static String get defaultBaseUrl {
    if (kIsWeb) {
      return 'http://localhost:5000/api';
    } else {
      // In Android emulator, 10.0.2.2 maps to host localhost
      return defaultTargetPlatform == TargetPlatform.android
          ? 'http://10.0.2.2:5000/api'
          : 'http://localhost:5000/api';
    }
  }

  static String get defaultSocketUrl {
    if (kIsWeb) {
      return 'http://localhost:5000';
    } else {
      return defaultTargetPlatform == TargetPlatform.android
          ? 'http://10.0.2.2:5000'
          : 'http://localhost:5000';
    }
  }

  // Storage keys
  static const String tokenKey = 'premvati_auth_token';
  static const String userKey = 'premvati_user_session';
  static const String selectedBranchKey = 'premvati_selected_branch';

  // Roles
  static const String roleSuperAdmin = 'SUPER_ADMIN';
  static const String roleCashier = 'CASHIER';
  static const String roleChef = 'CHEF';
  static const String roleCustomer = 'CUSTOMER';

  // Order Statuses
  static const String orderReceived = 'RECEIVED';
  static const String orderPreparing = 'PREPARING';
  static const String orderReady = 'READY_FOR_PICKUP';
  static const String orderCompleted = 'COMPLETED';
  static const String orderCancelled = 'CANCELLED';
}

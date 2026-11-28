import 'package:flutter/material.dart';
import '../../core/constants/app_constants.dart';
import '../../domain/entities/user_entity.dart';
import '../../domain/repositories/auth_repository.dart';
import '../../data/repositories/auth_repository_impl.dart';

class AuthProvider extends ChangeNotifier {
  final IAuthRepository _authRepo = AuthRepositoryImpl();

  UserEntity? _currentUser;
  bool _isLoading = false;
  bool _isInitialized = false;
  String? _errorMessage;
  String? _pendingEmail;

  UserEntity? get currentUser => _currentUser;
  bool get isLoading => _isLoading;
  bool get isInitialized => _isInitialized;
  String? get errorMessage => _errorMessage;
  String? get pendingEmail => _pendingEmail;
  bool get isAuthenticated => _currentUser != null;

  String get userRole => _currentUser?.role ?? AppConstants.roleCustomer;
  bool get isSuperAdmin => _currentUser?.isSuperAdmin ?? false;
  bool get isCashier => _currentUser?.isCashier ?? false;
  bool get isChef => _currentUser?.isChef ?? false;
  bool get isCustomer => _currentUser?.isCustomer ?? true;

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();
    try {
      _currentUser = await _authRepo.getCurrentUser();
    } catch (_) {}
    _isLoading = false;
    _isInitialized = true;
    notifyListeners();
  }

  Future<bool> sendOtp(String email) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.sendOtp(email);
      _pendingEmail = email;
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> verifyOtp(String otp, {String? name, String? phone}) async {
    if (_pendingEmail == null) return false;
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.verifyOtp(_pendingEmail!, otp, name: name, phone: phone);
      _currentUser = await _authRepo.getCurrentUser();
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<Map<String, dynamic>> customerRegister({
    required String name,
    required String email,
    required String phone,
    String? password,
    String? otp,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final res = await _authRepo.customerRegister(
        name: name,
        email: email,
        phone: phone,
        password: password,
        otp: otp,
      );
      if (res['token'] != null) {
        _currentUser = await _authRepo.getCurrentUser();
      }
      _isLoading = false;
      notifyListeners();
      return res;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return {'error': _errorMessage};
    }
  }

  Future<bool> customerLogin(String identifier, String password) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.customerLogin(identifier, password);
      _currentUser = await _authRepo.getCurrentUser();
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> demoCustomerLogin() async {
    return customerLogin('customer@premvati.com', 'Password@123');
  }

  Future<bool> staffLogin(String email, String password) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.staffLogin(email, password);
      _currentUser = await _authRepo.getCurrentUser();
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // Developer / Reviewer quick login helper to switch roles instantly for evaluation
  void switchDemoRole(String role, {String? branchId, String? branchName}) {
    String name = 'Harshil Mehta (Customer)';
    String email = 'customer@premvati.com';
    String? bId = branchId;
    String? bName = branchName;

    if (role == AppConstants.roleSuperAdmin) {
      name = 'Pramukh Admin (Super Admin)';
      email = 'admin@premvati.com';
    } else if (role == AppConstants.roleCashier) {
      name = 'Ramesh Patel (Cashier)';
      email = 'cashier.sg@premvati.com';
      bId = bId ?? '6ad5c9cb271cc351b0c2790e';
      bName = bName ?? 'Premvati - SG Highway';
    } else if (role == AppConstants.roleChef) {
      name = 'Chef Bhavesh Maharaj';
      email = 'chef.sg@premvati.com';
      bId = bId ?? '6ad5c9cb271cc351b0c2790e';
      bName = bName ?? 'Premvati - SG Highway';
    }

    _currentUser = UserEntity(
      id: 'demo_${role.toLowerCase()}',
      name: name,
      email: email,
      phone: '+91 9898000000',
      role: role,
      branchId: bId,
      branchName: bName,
      branchCity: 'Ahmedabad',
    );
    notifyListeners();
  }

  Future<bool> updateProfile({String? name, String? phone}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final updated = await _authRepo.updateProfile(name: name, phone: phone);
      _currentUser = updated;
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> changePassword({required String oldPassword, required String newPassword}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.changePassword(oldPassword: oldPassword, newPassword: newPassword);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    await _authRepo.logout();
    _currentUser = null;
    _pendingEmail = null;
    notifyListeners();
  }

  Future<bool> forgotPassword(String email) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.forgotPassword(email);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> resetPasswordWithOtp(String email, String otp, String newPassword) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.resetPasswordWithOtp(email, otp, newPassword);
      _currentUser = await _authRepo.getCurrentUser();
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> googleLogin({required String email, String? name, String? googleId, String? idToken}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _authRepo.googleLogin(
        email: email,
        name: name,
        googleId: googleId,
        idToken: idToken,
      );
      _currentUser = await _authRepo.getCurrentUser();
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
}

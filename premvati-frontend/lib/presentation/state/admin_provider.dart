import 'package:flutter/material.dart';
import '../../domain/entities/user_entity.dart';
import '../../domain/repositories/auth_repository.dart';
import '../../domain/repositories/analytics_repository.dart';
import '../../data/repositories/auth_repository_impl.dart';
import '../../data/repositories/analytics_repository_impl.dart';

class AdminProvider extends ChangeNotifier {
  final IAuthRepository _authRepo = AuthRepositoryImpl();
  final IAnalyticsRepository _analyticsRepo = AnalyticsRepositoryImpl();

  Map<String, dynamic>? _financials;
  Map<String, dynamic>? _cashierDailySummary;
  List<UserEntity> _users = [];
  bool _isLoading = false;
  String? _errorMessage;

  String? _selectedFinancialBranchId;

  Map<String, dynamic>? get financials => _financials;
  Map<String, dynamic>? get cashierDailySummary => _cashierDailySummary;
  List<UserEntity> get users => _users;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  String? get selectedFinancialBranchId => _selectedFinancialBranchId;

  Future<void> loadSuperAdminFinancials({String? branchId, String? startDate, String? endDate}) async {
    _selectedFinancialBranchId = branchId;
    _isLoading = true;
    notifyListeners();

    try {
      _financials = await _analyticsRepo.getSuperAdminFinancials(
        branchId: branchId,
        startDate: startDate,
        endDate: endDate,
      );
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadCashierDailySummary(String branchId, {String? date}) async {
    _isLoading = true;
    notifyListeners();

    try {
      _cashierDailySummary = await _analyticsRepo.getCashierDailySummary(branchId, date: date);
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadUsers({String? role, bool? isBanned, String? search}) async {
    _isLoading = true;
    notifyListeners();

    try {
      _users = await _authRepo.listUsers(role: role, isBanned: isBanned, search: search);
      debugPrint('[AdminProvider] loadUsers success: ${_users.length} users fetched');
    } catch (e) {
      _errorMessage = e.toString();
      debugPrint('[AdminProvider] loadUsers error: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<bool> banUser(String userId, bool isBanned, {String? reason}) async {
    try {
      await _authRepo.banUser(userId, isBanned, reason);
      final idx = _users.indexWhere((u) => u.id == userId);
      if (idx != -1) {
        final old = _users[idx];
        _users[idx] = UserEntity(
          id: old.id,
          name: old.name,
          email: old.email,
          phone: old.phone,
          role: old.role,
          branchId: old.branchId,
          branchName: old.branchName,
          isBanned: isBanned,
          banReason: reason,
        );
        notifyListeners();
      }
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> createStaff({
    required String name,
    required String email,
    required String password,
    required String role,
    required String branchId,
    String? phone,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final staff = await _authRepo.createStaff(
        name: name,
        email: email,
        password: password,
        role: role,
        branchId: branchId,
        phone: phone,
      );
      _users.insert(0, staff);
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

  Future<bool> toggleStaffStatus(String userId, bool isActive, {String? reason}) async {
    try {
      await _authRepo.toggleStaffStatus(userId, isActive, reason);
      final idx = _users.indexWhere((u) => u.id == userId);
      if (idx != -1) {
        final old = _users[idx];
        _users[idx] = UserEntity(
          id: old.id,
          name: old.name,
          email: old.email,
          phone: old.phone,
          role: old.role,
          branchId: old.branchId,
          branchName: old.branchName,
          isBanned: !isActive,
          banReason: reason ?? (isActive ? '' : 'Deactivated by Super Admin'),
        );
        notifyListeners();
      }
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> adminResetStaffPassword(String userId, String newPassword) async {
    try {
      await _authRepo.adminResetStaffPassword(userId, newPassword);
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }
}

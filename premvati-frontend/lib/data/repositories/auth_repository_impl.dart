import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../../core/constants/app_constants.dart';
import '../../core/network/api_client.dart';
import '../../domain/entities/user_entity.dart';
import '../../domain/repositories/auth_repository.dart';
import '../dtos/user_dto.dart';

class AuthRepositoryImpl implements IAuthRepository {
  final ApiClient _apiClient = ApiClient();

  @override
  Future<Map<String, dynamic>> sendOtp(String email) async {
    final response = await _apiClient.post(
      '/auth/send-otp',
      body: {'email': email},
      requiresAuth: false,
    );
    return response as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> verifyOtp(String email, String otp, {String? name, String? phone}) async {
    final body = <String, dynamic>{'email': email, 'otp': otp};
    if (name != null) body['name'] = name;
    if (phone != null) body['phone'] = phone;

    final response = await _apiClient.post(
      '/auth/verify-otp',
      body: body,
      requiresAuth: false,
    );

    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token'].toString());
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }

    return response as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> customerRegister({
    required String name,
    required String email,
    required String phone,
    String? password,
    String? otp,
  }) async {
    final body = <String, dynamic>{
      'name': name,
      'email': email,
      'phone': phone,
    };
    if (password != null && password.isNotEmpty) {
      body['password'] = password;
    }
    if (otp != null && otp.isNotEmpty) {
      body['otp'] = otp;
    }

    final response = await _apiClient.post(
      '/auth/customer-register',
      body: body,
      requiresAuth: false,
    );

    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token'].toString());
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }

    return response as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> customerLogin(String identifier, String password) async {
    final response = await _apiClient.post(
      '/auth/customer-login',
      body: {'identifier': identifier, 'password': password},
      requiresAuth: false,
    );

    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token'].toString());
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }

    return response as Map<String, dynamic>;
  }

  @override
  Future<Map<String, dynamic>> staffLogin(String email, String password) async {
    final response = await _apiClient.post(
      '/auth/staff-login',
      body: {'email': email, 'password': password},
      requiresAuth: false,
    );

    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token'].toString());
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }

    return response as Map<String, dynamic>;
  }

  @override
  Future<UserEntity?> getCurrentUser() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString(AppConstants.tokenKey);
    if (token == null || token.isEmpty) {
      return null;
    }

    final userString = prefs.getString(AppConstants.userKey);
    if (userString != null) {
      try {
        final Map<String, dynamic> map = jsonDecode(userString);
        return UserDto.fromJson(map);
      } catch (_) {}
    }

    // Try fetching from server if token is present
    try {
      final response = await _apiClient.get('/auth/me');
      if (response['user'] != null) {
        final user = UserDto.fromJson(response['user']);
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
        return user;
      }
    } catch (_) {}

    return null;
  }

  @override
  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(AppConstants.tokenKey);
    await prefs.remove(AppConstants.userKey);
  }

  @override
  Future<List<UserEntity>> listUsers({String? role, bool? isBanned, String? search}) async {
    final queryParams = <String, String>{};
    if (role != null) queryParams['role'] = role;
    if (isBanned != null) queryParams['isBanned'] = isBanned.toString();
    if (search != null) queryParams['search'] = search;

    final response = await _apiClient.get('/auth/users', queryParams: queryParams);
    final users = <UserEntity>[];
    if (response['users'] is List) {
      for (var u in response['users']) {
        users.add(UserDto.fromJson(u));
      }
    }
    return users;
  }

  @override
  Future<void> banUser(String userId, bool isBanned, String? reason) async {
    await _apiClient.patch(
      '/auth/users/$userId/ban',
      body: {'isBanned': isBanned, 'banReason': reason ?? ''},
    );
  }

  @override
  Future<UserEntity> createStaff({
    required String name,
    required String email,
    required String password,
    required String role,
    required String branchId,
    String? phone,
  }) async {
    final response = await _apiClient.post(
      '/auth/staff',
      body: {
        'name': name,
        'email': email,
        'password': password,
        'role': role,
        'branchId': branchId,
        'phone': phone ?? '',
      },
    );
    return UserDto.fromJson(response['data']);
  }

  @override
  Future<UserEntity> updateProfile({String? name, String? phone}) async {
    final payload = <String, dynamic>{};
    if (name != null) payload['name'] = name;
    if (phone != null) payload['phone'] = phone;

    final response = await _apiClient.put('/auth/profile', body: payload);
    final user = UserDto.fromJson(response['user']);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
    return user;
  }

  @override
  Future<void> changePassword({required String oldPassword, required String newPassword}) async {
    await _apiClient.put(
      '/auth/change-password',
      body: {
        'oldPassword': oldPassword,
        'newPassword': newPassword,
      },
    );
  }

  @override
  Future<void> adminResetStaffPassword(String userId, String newPassword) async {
    await _apiClient.put(
      '/auth/users/$userId/password',
      body: {'newPassword': newPassword},
    );
  }

  @override
  Future<void> toggleStaffStatus(String userId, bool isActive, String? reason) async {
    await _apiClient.patch(
      '/auth/users/$userId/status',
      body: {'isActive': isActive, 'reason': reason ?? ''},
    );
  }

  @override
  Future<Map<String, dynamic>> forgotPassword(String email) async {
    return await _apiClient.post(
      '/auth/forgot-password',
      body: {'email': email},
    );
  }

  @override
  Future<Map<String, dynamic>> resetPasswordWithOtp(String email, String otp, String newPassword) async {
    final response = await _apiClient.post(
      '/auth/reset-password',
      body: {'email': email, 'otp': otp, 'newPassword': newPassword},
    );
    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token']);
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }
    return response;
  }

  @override
  Future<Map<String, dynamic>> googleLogin({required String email, String? name, String? googleId, String? idToken}) async {
    final response = await _apiClient.post(
      '/auth/google-login',
      body: {
        'email': email,
        'name': name ?? '',
        'googleId': googleId ?? '',
        'idToken': idToken ?? ''
      },
    );
    if (response['token'] != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(AppConstants.tokenKey, response['token']);
      if (response['user'] != null) {
        await prefs.setString(AppConstants.userKey, jsonEncode(response['user']));
      }
    }
    return response;
  }
}

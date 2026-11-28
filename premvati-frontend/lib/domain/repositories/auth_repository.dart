import '../entities/user_entity.dart';

abstract class IAuthRepository {
  Future<Map<String, dynamic>> sendOtp(String email);
  Future<Map<String, dynamic>> verifyOtp(String email, String otp, {String? name, String? phone});
  Future<Map<String, dynamic>> customerRegister({
    required String name,
    required String email,
    required String phone,
    String? password,
    String? otp,
  });
  Future<Map<String, dynamic>> customerLogin(String identifier, String password);
  Future<Map<String, dynamic>> staffLogin(String email, String password);
  Future<UserEntity?> getCurrentUser();
  Future<void> logout();
  Future<List<UserEntity>> listUsers({String? role, bool? isBanned, String? search});
  Future<void> banUser(String userId, bool isBanned, String? reason);
  Future<UserEntity> createStaff({
    required String name,
    required String email,
    required String password,
    required String role,
    required String branchId,
    String? phone,
  });
  Future<UserEntity> updateProfile({String? name, String? phone});
  Future<void> changePassword({required String oldPassword, required String newPassword});
  Future<void> adminResetStaffPassword(String userId, String newPassword);
  Future<void> toggleStaffStatus(String userId, bool isActive, String? reason);
  Future<Map<String, dynamic>> forgotPassword(String email);
  Future<Map<String, dynamic>> resetPasswordWithOtp(String email, String otp, String newPassword);
  Future<Map<String, dynamic>> googleLogin({required String email, String? name, String? googleId, String? idToken});
}

class UserEntity {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String role;
  final String? branchId;
  final String? branchName;
  final String? branchCity;
  final bool isBanned;
  final String? banReason;

  const UserEntity({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    this.branchId,
    this.branchName,
    this.branchCity,
    this.isBanned = false,
    this.banReason,
  });

  bool get isSuperAdmin => role == 'SUPER_ADMIN';
  bool get isCashier => role == 'CASHIER';
  bool get isChef => role == 'CHEF';
  bool get isCustomer => role == 'CUSTOMER';
  bool get isActive => !isBanned;
}

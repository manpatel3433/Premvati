import '../../domain/entities/user_entity.dart';

class UserDto extends UserEntity {
  const UserDto({
    required super.id,
    required super.name,
    required super.email,
    required super.phone,
    required super.role,
    super.branchId,
    super.branchName,
    super.branchCity,
    super.isBanned = false,
    super.banReason,
  });

  factory UserDto.fromJson(Map<String, dynamic> json) {
    String? bId;
    String? bName;
    String? bCity;
    if (json['branchId'] != null) {
      if (json['branchId'] is Map) {
        bId = json['branchId']['_id']?.toString() ?? json['branchId']['id']?.toString();
        bName = json['branchId']['name']?.toString();
        bCity = json['branchId']['city']?.toString();
      } else {
        bId = json['branchId']?.toString();
      }
    } else if (json['branch'] != null && json['branch'] is Map) {
      bId = json['branch']['id']?.toString() ?? json['branch']['_id']?.toString();
      bName = json['branch']['name']?.toString();
      bCity = json['branch']['city']?.toString();
    }

    return UserDto(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      phone: json['phone']?.toString() ?? '',
      role: json['role']?.toString() ?? 'CUSTOMER',
      branchId: bId,
      branchName: bName,
      branchCity: bCity,
      isBanned: json['isBanned'] == true,
      banReason: json['banReason']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'role': role,
      'branchId': branchId,
      'branchName': branchName,
      'branchCity': branchCity,
      'isBanned': isBanned,
      'banReason': banReason,
    };
  }
}

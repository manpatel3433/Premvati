import '../../domain/entities/table_booking_entity.dart';

class TableBookingDto extends TableBookingEntity {
  const TableBookingDto({
    required super.id,
    required super.branchId,
    super.branchName,
    super.customerId,
    required super.customerName,
    required super.customerPhone,
    super.customerEmail = '',
    required super.guestCount,
    required super.bookingDate,
    required super.timeSlot,
    super.tableNumber = '',
    super.specialRequests = '',
    required super.status,
    required super.createdAt,
  });

  factory TableBookingDto.fromJson(Map<String, dynamic> json) {
    String bId = '';
    String? bName;
    if (json['branchId'] != null) {
      if (json['branchId'] is Map) {
        bId = json['branchId']['_id']?.toString() ?? json['branchId']['id']?.toString() ?? '';
        bName = json['branchId']['name']?.toString();
      } else {
        bId = json['branchId'].toString();
      }
    }

    return TableBookingDto(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      branchId: bId,
      branchName: bName,
      customerId: json['customerId']?.toString(),
      customerName: json['customerName']?.toString() ?? '',
      customerPhone: json['customerPhone']?.toString() ?? '',
      customerEmail: json['customerEmail']?.toString() ?? '',
      guestCount: (json['guestCount'] as num?)?.toInt() ?? 2,
      bookingDate: json['bookingDate']?.toString() ?? '',
      timeSlot: json['timeSlot']?.toString() ?? '',
      tableNumber: json['tableNumber']?.toString() ?? '',
      specialRequests: json['specialRequests']?.toString() ?? '',
      status: json['status']?.toString() ?? 'CONFIRMED',
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}

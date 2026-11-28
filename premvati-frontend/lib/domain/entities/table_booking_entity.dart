class TableBookingEntity {
  final String id;
  final String branchId;
  final String? branchName;
  final String? customerId;
  final String customerName;
  final String customerPhone;
  final String customerEmail;
  final int guestCount;
  final String bookingDate; // YYYY-MM-DD
  final String timeSlot;
  final String tableNumber;
  final String specialRequests;
  final String status;
  final DateTime createdAt;

  const TableBookingEntity({
    required this.id,
    required this.branchId,
    this.branchName,
    this.customerId,
    required this.customerName,
    required this.customerPhone,
    this.customerEmail = '',
    required this.guestCount,
    required this.bookingDate,
    required this.timeSlot,
    this.tableNumber = '',
    this.specialRequests = '',
    required this.status,
    required this.createdAt,
  });
}

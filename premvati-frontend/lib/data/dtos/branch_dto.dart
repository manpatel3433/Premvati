import '../../domain/entities/branch_entity.dart';

class BranchDto extends BranchEntity {
  const BranchDto({
    required super.id,
    required super.name,
    required super.code,
    required super.city,
    required super.state,
    required super.address,
    required super.contactNumber,
    required super.coordinates,
    required super.isFastingFaraliActive,
    required super.mealSlots,
    super.activeVisitorsCount = 0,
    super.totalTables = 20,
    super.hasFloors = true,
    super.floorCount = 1,
    super.floors = const [],
    super.isActive = true,
    super.activeMealSlots = const [],
    super.isOpen = true,
    super.closedReason,
    super.nextMealSlotName,
    super.nextMealSlotTime,
  });

  factory BranchDto.fromJson(Map<String, dynamic> json) {
    List<double> coords = [72.5714, 23.0225];
    if (json['location'] != null && json['location']['coordinates'] is List) {
      coords = (json['location']['coordinates'] as List)
          .map((e) => (e as num).toDouble())
          .toList();
    }

    final slots = <String, MealSlotWindow>{};
    if (json['mealSlots'] != null && json['mealSlots'] is Map) {
      final map = json['mealSlots'] as Map<String, dynamic>;
      map.forEach((key, val) {
        if (val is Map) {
          slots[key] = MealSlotWindow(
            start: val['start']?.toString() ?? '00:00',
            end: val['end']?.toString() ?? '23:59',
            enabled: val['enabled'] != false,
          );
        }
      });
    }

    final activeSlots = <String>[];
    if (json['activeMealSlots'] is List) {
      for (var s in json['activeMealSlots']) {
        activeSlots.add(s.toString());
      }
    }

    final floorList = <Map<String, dynamic>>[];
    if (json['floors'] is List) {
      for (var f in json['floors']) {
        if (f is Map) {
          floorList.add(Map<String, dynamic>.from(f));
        }
      }
    }

    final bool isOpen = json['isOpen'] != null ? json['isOpen'] == true : (activeSlots.isNotEmpty);
    String? closedReason;
    String? nextSlotName;
    String? nextSlotTime;

    if (json['operatingStatus'] is Map) {
      final op = json['operatingStatus'] as Map<String, dynamic>;
      closedReason = op['message']?.toString();
      nextSlotName = op['nextSlotName']?.toString();
      nextSlotTime = op['nextSlotTime']?.toString();
    }

    return BranchDto(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      code: json['code']?.toString() ?? '',
      city: json['city']?.toString() ?? '',
      state: json['state']?.toString() ?? '',
      address: json['address']?.toString() ?? '',
      contactNumber: json['contactNumber']?.toString() ?? '',
      coordinates: coords,
      isFastingFaraliActive: json['isFastingFaraliActive'] == true,
      mealSlots: slots,
      activeVisitorsCount: (json['activeVisitorsCount'] as num?)?.toInt() ?? 0,
      totalTables: (json['totalTables'] as num?)?.toInt() ?? 20,
      hasFloors: json['hasFloors'] != false,
      floorCount: (json['floorCount'] as num?)?.toInt() ?? 1,
      floors: floorList,
      isActive: json['isActive'] != false,
      activeMealSlots: activeSlots,
      isOpen: isOpen,
      closedReason: closedReason,
      nextMealSlotName: nextSlotName,
      nextMealSlotTime: nextSlotTime,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'code': code,
      'city': city,
      'state': state,
      'address': address,
      'contactNumber': contactNumber,
      'coordinates': coordinates,
      'isFastingFaraliActive': isFastingFaraliActive,
      'totalTables': totalTables,
      'isActive': isActive,
    };
  }
}

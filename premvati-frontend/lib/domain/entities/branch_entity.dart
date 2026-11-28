class MealSlotWindow {
  final String start;
  final String end;
  final bool enabled;

  const MealSlotWindow({
    required this.start,
    required this.end,
    this.enabled = true,
  });
}

class BranchEntity {
  final String id;
  final String name;
  final String code;
  final String city;
  final String state;
  final String address;
  final String contactNumber;
  final List<double> coordinates; // [lng, lat]
  final bool isFastingFaraliActive;
  final Map<String, MealSlotWindow> mealSlots;
  final int activeVisitorsCount;
  final int totalTables;
  final bool hasFloors;
  final int floorCount;
  final List<Map<String, dynamic>> floors;
  final bool isActive;
  final List<String> activeMealSlots;
  final bool isOpen;
  final String? closedReason;
  final String? nextMealSlotName;
  final String? nextMealSlotTime;

  const BranchEntity({
    required this.id,
    required this.name,
    required this.code,
    required this.city,
    required this.state,
    required this.address,
    required this.contactNumber,
    required this.coordinates,
    required this.isFastingFaraliActive,
    required this.mealSlots,
    this.activeVisitorsCount = 0,
    this.totalTables = 20,
    this.hasFloors = true,
    this.floorCount = 1,
    this.floors = const [],
    this.isActive = true,
    this.activeMealSlots = const [],
    this.isOpen = true,
    this.closedReason,
    this.nextMealSlotName,
    this.nextMealSlotTime,
  });

  bool get isOperatingNow {
    if (!isOpen) return false;
    final now = DateTime.now();
    final currentMinutes = now.hour * 60 + now.minute;
    if (mealSlots.isEmpty) return true;

    for (var entry in mealSlots.values) {
      if (entry.enabled) {
        final startParts = entry.start.split(':').map((e) => int.tryParse(e) ?? 0).toList();
        final endParts = entry.end.split(':').map((e) => int.tryParse(e) ?? 0).toList();
        final startMin = (startParts.isNotEmpty ? startParts[0] : 0) * 60 + (startParts.length > 1 ? startParts[1] : 0);
        final endMin = (endParts.isNotEmpty ? endParts[0] : 0) * 60 + (endParts.length > 1 ? endParts[1] : 0);
        if (currentMinutes >= startMin && currentMinutes <= endMin) {
          return true;
        }
      }
    }
    return false;
  }

  double get longitude => coordinates.isNotEmpty ? coordinates[0] : 0.0;
  double get latitude => coordinates.length > 1 ? coordinates[1] : 0.0;

  List<Map<String, dynamic>> get allTablesWithCapacity {
    final list = <Map<String, dynamic>>[];
    if (!hasFloors || floors.isEmpty) {
      final total = totalTables > 0 ? totalTables : 20;
      for (int i = 1; i <= total; i++) {
        list.add({
          'tableNumber': 'Table $i',
          'floorName': 'Main Floor',
          'floorNumber': 1,
          'capacity': 4,
        });
      }
      return list;
    }

    int fallbackTableIndex = 1;
    for (var f in floors) {
      final floorName = f['name']?.toString() ?? 'Floor ${f['floorNumber'] ?? 1}';
      final floorNum = (f['floorNumber'] as num?)?.toInt() ?? 1;
      final defaultCap = (f['defaultCapacity'] as num?)?.toInt() ?? 4;
      final tablesRaw = f['tables'];

      if (tablesRaw is List && tablesRaw.isNotEmpty) {
        for (var t in tablesRaw) {
          if (t is Map) {
            list.add({
              'tableNumber': t['tableNumber']?.toString() ?? 'Table $fallbackTableIndex',
              'floorName': floorName,
              'floorNumber': floorNum,
              'capacity': (t['capacity'] as num?)?.toInt() ?? defaultCap,
            });
            fallbackTableIndex++;
          }
        }
      } else {
        final count = (f['tableCount'] as num?)?.toInt() ?? 10;
        final start = (f['tableStart'] as num?)?.toInt() ?? fallbackTableIndex;
        for (int i = 0; i < count; i++) {
          final tNum = start + i;
          list.add({
            'tableNumber': 'Table $tNum',
            'floorName': floorName,
            'floorNumber': floorNum,
            'capacity': defaultCap,
          });
          fallbackTableIndex = tNum + 1;
        }
      }
    }
    return list;
  }

  int getTableCapacity(String tableNumber) {
    for (var t in allTablesWithCapacity) {
      if (t['tableNumber'] == tableNumber) {
        return (t['capacity'] as int?) ?? 4;
      }
    }
    return 4;
  }

  String getTableFloor(String tableNumber) {
    for (var t in allTablesWithCapacity) {
      if (t['tableNumber'] == tableNumber) {
        return t['floorName']?.toString() ?? '';
      }
    }
    return '';
  }
}

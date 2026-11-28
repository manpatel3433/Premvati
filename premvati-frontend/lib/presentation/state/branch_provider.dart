import 'package:flutter/material.dart';
import '../../core/network/socket_service.dart';
import '../../domain/entities/branch_entity.dart';
import '../../domain/repositories/branch_repository.dart';
import '../../data/repositories/branch_repository_impl.dart';

class BranchProvider extends ChangeNotifier {
  final IBranchRepository _branchRepo = BranchRepositoryImpl();
  final SocketService _socketService = SocketService();

  List<BranchEntity> _branches = [];
  List<String> _cities = [];
  BranchEntity? _selectedBranch;
  String _selectedCity = 'All';
  bool _isLoading = false;
  String? _errorMessage;
  int _activeVisitors = 0;
  String? _pendingUserBranchId;
  String? _pendingUserBranchCity;

  List<BranchEntity> get branches => _branches;
  List<String> get cities => _cities;
  BranchEntity? get selectedBranch => _selectedBranch;
  String get selectedCity => _selectedCity;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  int get activeVisitors => _activeVisitors;

  bool get isFaraliActive => _selectedBranch?.isFastingFaraliActive ?? false;
  bool get hasFloors => _selectedBranch?.hasFloors ?? true;
  int get floorCount => _selectedBranch?.floorCount ?? 1;
  List<Map<String, dynamic>> get floors => _selectedBranch?.floors ?? const [];
  bool get isOpen => _selectedBranch?.isOperatingNow ?? true;
  String? get closedReason => _selectedBranch?.closedReason;
  String? get nextMealSlotName => _selectedBranch?.nextMealSlotName;
  String? get nextMealSlotTime => _selectedBranch?.nextMealSlotTime;

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();

    try {
      _cities = await _branchRepo.getCities();
      _branches = await _branchRepo.getBranches(isActive: true);

      if (_pendingUserBranchId != null) {
        selectBranchForUser(_pendingUserBranchId, userBranchCity: _pendingUserBranchCity);
      } else if (_branches.isNotEmpty && _selectedBranch == null) {
        _selectedBranch = _branches[0];
      }

      if (_selectedBranch != null) {
        _setupSocketListeners();
        _socketService.joinBranch(_selectedBranch!.id);
      }
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
  }

  void _setupSocketListeners() {
    _socketService.onVisitorCountChanged = (count) {
      _activeVisitors = count;
      notifyListeners();
    };

    _socketService.onFaraliToggled = (isFarali) {
      if (_selectedBranch != null) {
        _selectedBranch = BranchEntity(
          id: _selectedBranch!.id,
          name: _selectedBranch!.name,
          code: _selectedBranch!.code,
          city: _selectedBranch!.city,
          state: _selectedBranch!.state,
          address: _selectedBranch!.address,
          contactNumber: _selectedBranch!.contactNumber,
          coordinates: _selectedBranch!.coordinates,
          isFastingFaraliActive: isFarali,
          mealSlots: _selectedBranch!.mealSlots,
          activeVisitorsCount: _selectedBranch!.activeVisitorsCount,
          totalTables: _selectedBranch!.totalTables,
          hasFloors: _selectedBranch!.hasFloors,
          floorCount: _selectedBranch!.floorCount,
          floors: _selectedBranch!.floors,
          isActive: _selectedBranch!.isActive,
          activeMealSlots: _selectedBranch!.activeMealSlots,
        );
        notifyListeners();
      }
    };

    _socketService.onBranchFloorUpdated = (data) {
      if (data != null && data['branchId'] != null) {
        final bId = data['branchId'].toString();
        if (_selectedBranch?.id == bId) {
          _selectedBranch = BranchEntity(
            id: _selectedBranch!.id,
            name: _selectedBranch!.name,
            code: _selectedBranch!.code,
            city: _selectedBranch!.city,
            state: _selectedBranch!.state,
            address: _selectedBranch!.address,
            contactNumber: _selectedBranch!.contactNumber,
            coordinates: _selectedBranch!.coordinates,
            isFastingFaraliActive: _selectedBranch!.isFastingFaraliActive,
            mealSlots: _selectedBranch!.mealSlots,
            activeVisitorsCount: _selectedBranch!.activeVisitorsCount,
            totalTables: (data['totalTables'] as num?)?.toInt() ?? _selectedBranch!.totalTables,
            hasFloors: data['hasFloors'] == true,
            floorCount: (data['floorCount'] as num?)?.toInt() ?? _selectedBranch!.floorCount,
            floors: (data['floors'] is List)
                ? (data['floors'] as List).map((f) => Map<String, dynamic>.from(f as Map)).toList()
                : _selectedBranch!.floors,
            isActive: _selectedBranch!.isActive,
            activeMealSlots: _selectedBranch!.activeMealSlots,
          );
          notifyListeners();
        }
      }
    };
  }

  void selectCity(String city) {
    _selectedCity = city;
    notifyListeners();
  }

  List<BranchEntity> get filteredBranches {
    if (_selectedCity == 'All') return _branches;
    return _branches.where((b) => b.city.toLowerCase() == _selectedCity.toLowerCase()).toList();
  }

  void selectBranch(BranchEntity branch) {
    if (_selectedBranch?.id != branch.id) {
      if (_selectedBranch != null) {
        _socketService.leaveBranch(_selectedBranch!.id);
      }
      _selectedBranch = branch;
      _activeVisitors = branch.activeVisitorsCount;
      _socketService.joinBranch(branch.id);
      notifyListeners();
    }
  }

  void selectBranchForUser(String? userBranchId, {String? userBranchCity}) {
    _pendingUserBranchId = userBranchId;
    _pendingUserBranchCity = userBranchCity;
    if (_branches.isEmpty) return;

    if (userBranchId != null && userBranchId.isNotEmpty) {
      final match = _branches.where((b) => b.id == userBranchId).firstOrNull;
      if (match != null) {
        selectBranch(match);
        return;
      }
    }
    if (userBranchCity != null && userBranchCity.isNotEmpty && userBranchCity != 'All') {
      selectCity(userBranchCity);
      final matchCity = _branches.where((b) => b.city.toLowerCase() == userBranchCity.toLowerCase()).firstOrNull;
      if (matchCity != null) {
        selectBranch(matchCity);
      }
    }
  }

  Future<bool> updateFloorSettings({
    String? branchId,
    bool? hasFloors,
    int? floorCount,
    List<Map<String, dynamic>>? floors,
    int? totalTables,
  }) async {
    final targetId = branchId ?? _selectedBranch?.id;
    if (targetId == null) return false;
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final updated = await _branchRepo.updateFloorSettings(
        targetId,
        hasFloors: hasFloors,
        floorCount: floorCount,
        floors: floors,
        totalTables: totalTables,
      );
      if (_selectedBranch?.id == targetId) {
        _selectedBranch = updated;
      }
      final idx = _branches.indexWhere((b) => b.id == targetId);
      if (idx != -1) {
        _branches[idx] = updated;
      }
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

  // Simulated GPS auto-detection: checks device coordinates against branches
  Future<void> autoDetectNearestLocation({double lng = 72.5074, double lat = 23.0338}) async {
    _isLoading = true;
    notifyListeners();
    try {
      final nearest = await _branchRepo.findNearestBranch(lng, lat);
      if (nearest != null) {
        selectBranch(nearest);
      }
    } catch (_) {}
    _isLoading = false;
    notifyListeners();
  }

  // Cashier & Admin daily Farali toggle
  Future<bool> toggleFarali(bool isFastingFaraliActive) async {
    if (_selectedBranch == null) return false;
    try {
      final updated = await _branchRepo.toggleFarali(_selectedBranch!.id, isFastingFaraliActive);
      _selectedBranch = updated;

      // Update in branches list
      final idx = _branches.indexWhere((b) => b.id == updated.id);
      if (idx != -1) {
        _branches[idx] = updated;
      }

      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<void> refreshBranches() async {
    try {
      _branches = await _branchRepo.getBranches(isActive: true);
      _cities = await _branchRepo.getCities();
      if (_selectedBranch != null) {
        final match = _branches.firstWhere((b) => b.id == _selectedBranch!.id, orElse: () => _branches.first);
        _selectedBranch = match;
      }
      notifyListeners();
    } catch (_) {}
  }

  Future<bool> createBranch(Map<String, dynamic> data) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      final newBranch = await _branchRepo.createBranch(data);
      _branches.insert(0, newBranch);
      _cities = await _branchRepo.getCities();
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

  Future<bool> updateBranch(String id, Map<String, dynamic> data) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      final updated = await _branchRepo.updateBranch(id, data);
      final idx = _branches.indexWhere((b) => b.id == id);
      if (idx != -1) {
        _branches[idx] = updated;
      }
      if (_selectedBranch?.id == id) {
        _selectedBranch = updated;
      }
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

  Future<bool> deleteBranch(String id) async {
    try {
      await _branchRepo.deleteBranch(id);
      _branches.removeWhere((b) => b.id == id);
      if (_selectedBranch?.id == id) {
        _selectedBranch = _branches.isNotEmpty ? _branches.first : null;
      }
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString().replaceFirst('Exception: ', '');
      notifyListeners();
      return false;
    }
  }
}

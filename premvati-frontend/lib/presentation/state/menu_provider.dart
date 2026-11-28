import 'package:flutter/material.dart';
import '../../core/network/socket_service.dart';
import '../../domain/entities/menu_item_entity.dart';
import '../../domain/repositories/menu_repository.dart';
import '../../data/repositories/menu_repository_impl.dart';

class MenuProvider extends ChangeNotifier {
  final IMenuRepository _menuRepo = MenuRepositoryImpl();
  final SocketService _socketService = SocketService();

  List<MenuItemEntity> _items = [];
  List<String> _categories = ['All'];
  String _selectedCategory = 'All';
  String _dietaryFilter = 'ALL'; // 'ALL', 'REGULAR', 'FARALI'
  String _searchQuery = '';
  bool _isLoading = false;
  String? _errorMessage;
  String? _currentBranchId;
  bool _isFaraliActive = false;
  bool _isOpen = true;
  String? _statusMessage;
  Map<String, dynamic>? _operatingStatus;

  List<MenuItemEntity> get items {
    if (!_isOpen) {
      return const [];
    }
    final available = _items.where((i) => i.isAvailable).toList();
    if (_dietaryFilter == 'REGULAR') {
      return available.where((i) => !i.isFarali).toList();
    } else if (_dietaryFilter == 'FARALI') {
      return available.where((i) => i.isFarali).toList();
    }
    return available;
  }

  List<MenuItemEntity> get rawAllItems => _items;
  List<String> get categories => _categories;
  String get selectedCategory => _selectedCategory;
  String get dietaryFilter => _dietaryFilter;
  String get searchQuery => _searchQuery;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  bool get isFaraliActive => _isFaraliActive;
  bool get isBranchOpen => _isOpen;
  String? get statusMessage => _statusMessage;
  Map<String, dynamic>? get operatingStatus => _operatingStatus;

  void setDietaryFilter(String filter) {
    _dietaryFilter = filter;
    notifyListeners();
  }

  void initSocketListener() {
    _socketService.onItemAvailabilityChanged = (itemId, isAvailable, name) {
      final index = _items.indexWhere((item) => item.id == itemId);
      if (index != -1) {
        _items[index] = _items[index].copyWith(isAvailable: isAvailable);
        notifyListeners();
      }
    };

    _socketService.onMenuItemUpdated = (data) {
      if (_currentBranchId != null) {
        loadMenu(_currentBranchId!, includeAll: true);
      }
    };
  }

  Future<void> loadMenu(String branchId, {bool includeAll = true}) async {
    _currentBranchId = branchId;
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _categories = await _menuRepo.getCategories(branchId);
      final result = await _menuRepo.getBranchMenu(
        branchId,
        category: _selectedCategory == 'All' ? null : _selectedCategory,
        search: _searchQuery.isEmpty ? null : _searchQuery,
        includeAll: includeAll,
      );

      _items = result['items'] as List<MenuItemEntity>;
      _isFaraliActive = result['isFastingFaraliActive'] == true;
      _isOpen = result['isOpen'] != false;
      _statusMessage = result['statusMessage']?.toString();
      _operatingStatus = result['operatingStatus'] as Map<String, dynamic>?;
    } catch (e) {
      _errorMessage = e.toString();
    }

    _isLoading = false;
    notifyListeners();
  }

  void selectCategory(String category) {
    _selectedCategory = category;
    if (_currentBranchId != null) {
      loadMenu(_currentBranchId!);
    }
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    if (_currentBranchId != null) {
      loadMenu(_currentBranchId!);
    }
  }

  // Chef / Cashier Out-of-Stock Toggle (86 list)
  Future<bool> toggleAvailability(String itemId, bool isAvailable) async {
    try {
      final updated = await _menuRepo.toggleAvailability(itemId, isAvailable);
      final idx = _items.indexWhere((i) => i.id == itemId);
      if (idx != -1) {
        _items[idx] = updated;
        notifyListeners();
      }
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> addMenuItem(Map<String, dynamic> data) async {
    try {
      await _menuRepo.createMenuItem(data);
      if (_currentBranchId != null) {
        loadMenu(_currentBranchId!, includeAll: true);
      }
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> updateMenuItem(String id, Map<String, dynamic> data) async {
    try {
      await _menuRepo.updateMenuItem(id, data);
      if (_currentBranchId != null) {
        loadMenu(_currentBranchId!, includeAll: true);
      }
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }

  Future<bool> deleteMenuItem(String id) async {
    try {
      await _menuRepo.deleteMenuItem(id);
      _items.removeWhere((i) => i.id == id);
      notifyListeners();
      return true;
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return false;
    }
  }
}

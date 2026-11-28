import 'package:flutter/foundation.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import '../constants/app_constants.dart';

class SocketService {
  static final SocketService _instance = SocketService._internal();
  factory SocketService() => _instance;
  SocketService._internal();

  io.Socket? _socket;
  String? _currentBranchId;

  // Callbacks
  Function(int count)? onVisitorCountChanged;
  Function(dynamic order)? onOrderCreated;
  Function(dynamic order)? onOrderUpdated;
  Function(dynamic payload)? onOrderAppended;
  Function(bool isFaraliActive)? onFaraliToggled;
  Function(String itemId, bool isAvailable, String name)? onItemAvailabilityChanged;
  Function(dynamic data)? onMenuItemUpdated;
  Function(dynamic data)? onBranchFloorUpdated;

  bool get isConnected => _socket?.connected ?? false;

  void init({String? url}) {
    final socketUrl = url ?? AppConstants.defaultSocketUrl;

    if (_socket != null && _socket!.connected) {
      return;
    }

    try {
      _socket = io.io(
        socketUrl,
        io.OptionBuilder()
            .setTransports(['websocket', 'polling'])
            .enableAutoConnect()
            .enableReconnection()
            .build(),
      );

      _socket!.onConnect((_) {
        debugPrint('[SocketService] Connected to real-time engine: $socketUrl');
        if (_currentBranchId != null) {
          joinBranch(_currentBranchId!);
        }
      });

      _socket!.onDisconnect((_) {
        debugPrint('[SocketService] Disconnected from server');
      });

      _socket!.on('visitor_count', (data) {
        if (data != null && data['activeVisitorsCount'] != null) {
          final count = data['activeVisitorsCount'] as int;
          onVisitorCountChanged?.call(count);
        }
      });

      _socket!.on('order_created', (data) {
        onOrderCreated?.call(data);
      });

      _socket!.on('order_updated', (data) {
        onOrderUpdated?.call(data);
      });

      _socket!.on('order_appended', (data) {
        onOrderAppended?.call(data);
      });

      _socket!.on('farali_toggled', (data) {
        if (data != null && data['isFastingFaraliActive'] != null) {
          final active = data['isFastingFaraliActive'] as bool;
          onFaraliToggled?.call(active);
        }
      });

      _socket!.on('item_availability', (data) {
        if (data != null) {
          final itemId = data['menuItemId']?.toString() ?? '';
          final isAvailable = data['isAvailable'] as bool? ?? true;
          final name = data['name']?.toString() ?? '';
          onItemAvailabilityChanged?.call(itemId, isAvailable, name);
        }
      });

      _socket!.on('menu_item_updated', (data) {
        onMenuItemUpdated?.call(data);
      });

      _socket!.on('branch_floor_updated', (data) {
        onBranchFloorUpdated?.call(data);
      });
    } catch (e) {
      debugPrint('[SocketService Error] $e');
    }
  }

  void joinBranch(String branchId) {
    _currentBranchId = branchId;
    if (_socket != null && _socket!.connected) {
      _socket!.emit('join_branch', branchId);
      debugPrint('[SocketService] Joined room branch:$branchId');
    }
  }

  void leaveBranch(String branchId) {
    if (_socket != null && _socket!.connected) {
      _socket!.emit('leave_branch', branchId);
    }
    if (_currentBranchId == branchId) {
      _currentBranchId = null;
    }
  }

  void disconnect() {
    _socket?.disconnect();
    _socket?.dispose();
    _socket = null;
  }
}

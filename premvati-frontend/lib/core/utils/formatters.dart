import 'package:intl/intl.dart';

class Formatters {
  static final NumberFormat _currencyFormat = NumberFormat.currency(
    locale: 'en_IN',
    symbol: '₹',
    decimalDigits: 0,
  );

  static final NumberFormat _currencyFormatWithDecimals = NumberFormat.currency(
    locale: 'en_IN',
    symbol: '₹',
    decimalDigits: 2,
  );

  static String formatCurrency(num amount, {bool showDecimals = false}) {
    if (showDecimals || amount % 1 != 0) {
      return _currencyFormatWithDecimals.format(amount);
    }
    return _currencyFormat.format(amount);
  }

  static String formatDate(DateTime date) {
    return DateFormat('dd MMM yyyy, hh:mm a').format(date);
  }

  static String formatShortDate(DateTime date) {
    return DateFormat('dd MMM, hh:mm a').format(date);
  }

  static String formatTimeElapsed(DateTime dateTime) {
    final diff = DateTime.now().difference(dateTime);
    if (diff.inSeconds < 60) {
      return 'Just now';
    } else if (diff.inMinutes < 60) {
      return '${diff.inMinutes}m ago';
    } else if (diff.inHours < 24) {
      return '${diff.inHours}h ${diff.inMinutes % 60}m ago';
    } else {
      return '${diff.inDays}d ago';
    }
  }

  static String formatMealSlotName(String slotKey) {
    switch (slotKey.toUpperCase()) {
      case 'BREAKFAST':
        return 'Breakfast (07:00 - 11:00)';
      case 'LUNCH':
        return 'Lunch (11:30 - 15:30)';
      case 'SNACKS':
        return 'Snacks (16:00 - 18:30)';
      case 'DINNER':
        return 'Dinner (19:00 - 22:30)';
      case 'ALL_DAY':
      default:
        return 'All Day Special';
    }
  }
}

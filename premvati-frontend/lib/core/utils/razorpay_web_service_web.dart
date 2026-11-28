// ignore: avoid_web_libraries_in_flutter
import 'dart:async';
import 'dart:convert';
import 'dart:js' as js;

Future<Map<String, dynamic>?> launchRazorpayWebCheckout({
  required String keyId,
  required int amountInPaise,
  required String currency,
  required String name,
  required String description,
  required String orderId,
  required String customerName,
  required String customerPhone,
  required String customerEmail,
}) async {
  final completer = Completer<Map<String, dynamic>?>();

  final options = {
    'key': keyId,
    'amount': amountInPaise,
    'currency': currency,
    'name': name,
    'description': description,
    'order_id': orderId,
    'prefill': {
      'name': customerName,
      'contact': customerPhone,
      'email': customerEmail,
    },
    'theme': {
      'color': '#B71C1C',
    },
  };

  final successCb = 'rzp_success_${DateTime.now().millisecondsSinceEpoch}';
  final failureCb = 'rzp_fail_${DateTime.now().millisecondsSinceEpoch}';

  js.context[successCb] = (String responseJson) {
    try {
      final data = jsonDecode(responseJson) as Map<String, dynamic>;
      if (!completer.isCompleted) completer.complete(data);
    } catch (_) {
      if (!completer.isCompleted) completer.complete({'raw': responseJson});
    }
  };

  js.context[failureCb] = (String errJson) {
    if (!completer.isCompleted) completer.complete(null);
  };

  try {
    js.context.callMethod('launchRazorpayWeb', [
      jsonEncode(options),
      successCb,
      failureCb,
    ]);
  } catch (e) {
    if (!completer.isCompleted) completer.complete(null);
  }

  return completer.future;
}

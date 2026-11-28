class ServerException implements Exception {
  final String message;
  final int? statusCode;
  final dynamic errors;
  final dynamic details;

  ServerException({required this.message, this.statusCode, this.errors, this.details});

  @override
  String toString() => message;
}

class NetworkException implements Exception {
  final String message;
  NetworkException([this.message = 'Network connection failed. Please check your internet connection.']);

  @override
  String toString() => message;
}

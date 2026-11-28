const TableBooking = require('../entities/TableBooking');

class BookingRepository {
  async create(bookingData) {
    return TableBooking.create(bookingData);
  }

  async findById(id) {
    return TableBooking.findById(id).populate('branchId', 'name city address');
  }

  async findByBranch(branchId, { bookingDate, status }) {
    const filter = { branchId };
    if (bookingDate) filter.bookingDate = bookingDate;
    if (status) filter.status = status;
    return TableBooking.find(filter).sort({ bookingDate: 1, timeSlot: 1 });
  }

  async findByCustomer(customerId) {
    return TableBooking.find({ customerId })
      .populate('branchId', 'name city address')
      .sort({ bookingDate: -1, timeSlot: -1 });
  }

  async updateStatus(id, status, tableNumber) {
    const update = { status };
    if (tableNumber) update.tableNumber = tableNumber;
    return TableBooking.findByIdAndUpdate(id, update, { new: true });
  }
}

module.exports = new BookingRepository();
